#include "hfsm.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include <time.h>

// ! ========================= 变 量 声 明 ========================= ! //

typedef enum { Start = 1, Hold, Resume, SampleReady, Timeout, Cancel, Stay, SelectAuto, SelectManual } Event;
typedef enum { Root, Idle, Work, Running, Paused, Done, Expired, StateCount } StateId;
typedef struct {
    const HfsmState *nodes[StateCount];
    unsigned now_ms, since_ms, remaining_ms, accepted_sample_ms;
    bool fresh_feedback, sampling_enabled, logging;
    unsigned actions;
    char trace[384];
} Job;
typedef struct { const HfsmState *manual, *automatic; } Mode;

// ! ========================= 私 有 函 数 声 明 ========================= ! //

static void note(HfsmMachine *machine, char operation);
static void enter(HfsmMachine *machine);
static void leave(HfsmMachine *machine);
static void act(HfsmMachine *machine);
static HfsmResult handle_job(HfsmMachine *machine, const HfsmEvent *event);
static HfsmResult handle_mode(HfsmMachine *machine, const HfsmEvent *event);
static void build_job(Hfsm *fsm, Job *job);
static void build_mode(Hfsm *fsm, Mode *mode);
static void step(Hfsm *fsm, Event event);
static void cooperative_trace(void);
static void cost_on_host(Hfsm *job, Hfsm *mode, Job *context);

// ! ========================= 接 口 函 数 实 现 ========================= ! //

int main(void)
{
    Hfsm job_fsm, mode_fsm;
    Job job = {.logging = true};
    Mode mode;
    build_job(&job_fsm, &job);
    build_mode(&mode_fsm, &mode);

    assert(strcmp(job.trace, "+Root +Idle ") == 0 && job.actions == 0);
    job.trace[0] = '\0';
    step(&mode_fsm, SelectAuto);
    assert(strcmp(hfsm.state(&mode_fsm)->name, "Auto") == 0);
    assert(hfsm.state(&job_fsm) == job.nodes[Idle]);

    job.now_ms = 10;
    step(&job_fsm, Start);
    assert(strcmp(job.trace, "?Idle -Idle +Work +Running *Running *Work *Root ") == 0);
    puts(job.trace);
    assert(job.sampling_enabled && job.actions == 3);
    job.trace[0] = '\0';
    job.now_ms = 18;
    step(&job_fsm, Hold);
    assert(strcmp(job.trace, "?Running ?Work -Running +Paused *Paused *Work *Root ") == 0);
    puts(job.trace);
    assert(job.remaining_ms == 22 && !job.sampling_enabled);
    job.trace[0] = '\0';
    job.now_ms = 49;
    step(&job_fsm, Resume);
    assert(hfsm.state(&job_fsm) == job.nodes[Paused]);
    job.now_ms = 50;
    job.fresh_feedback = true;
    step(&job_fsm, Resume);
    assert(job.since_ms == 50 && job.sampling_enabled);
    job.now_ms = 68;
    HfsmEventData sample = {.u32 = job.now_ms};
    assert(hfsm.post(&job_fsm, SampleReady, &sample) == hfsm.OK);
    sample.u32 = 999;  // 队列已经复制整个联合体
    assert(hfsm.process(&job_fsm) == hfsm.OK);
    assert(hfsm.state(&job_fsm) == job.nodes[Done]);
    assert(job.accepted_sample_ms == 68 && !job.sampling_enabled);

    job.trace[0] = '\0';
    unsigned before = job.actions;
    step(&job_fsm, Stay);
    assert(strcmp(job.trace, "?Done *Done *Root ") == 0 && job.actions == before + 2);
    job.trace[0] = '\0';
    assert(hfsm.process(&job_fsm) == hfsm.OK);
    assert(strcmp(job.trace, "*Done *Root ") == 0);
    printf("remaining_at_hold=22 ms, resume=50 ms, sample=%u ms, mode=%s\n",
           job.accepted_sample_ms, hfsm.state(&mode_fsm)->name);

    job.trace[0] = '\0';
    assert(hfsm.post(&job_fsm, Cancel, NULL) == hfsm.OK);
    assert(hfsm.pause(&job_fsm) == hfsm.OK);
    assert(hfsm.post(&job_fsm, Resume, NULL) == hfsm.NOT_STARTED);
    assert(hfsm.process(&job_fsm) == hfsm.NOT_STARTED);
    assert(hfsm.clear(&job_fsm) == hfsm.NOT_STARTED);
    assert(job_fsm.machine.queue_count == 1);
    assert(hfsm.go_on(&job_fsm) == hfsm.OK);
    assert(hfsm.process(&job_fsm) == hfsm.OK);
    assert(hfsm.state(&job_fsm) == job.nodes[Idle]);

    job.logging = false;
    for (unsigned i = 0; i < HFSM_PENDING_QUEUE_MAX; ++i)
        assert(hfsm.post(&job_fsm, Stay, NULL) == hfsm.OK);
    assert(hfsm.post(&job_fsm, Stay, NULL) == hfsm.NO_SPACE);
    assert(hfsm.clear(&job_fsm) == hfsm.OK && job_fsm.machine.queue_count == 0);

    job.now_ms = 100;
    step(&job_fsm, Start);
    job.now_ms = 130;
    if (job.now_ms - job.since_ms >= job.remaining_ms) step(&job_fsm, Timeout);
    assert(hfsm.state(&job_fsm) == job.nodes[Expired] && !job.sampling_enabled);
    assert(hfsm.post(&job_fsm, Cancel, NULL) == hfsm.OK);
    job.logging = true;
    job.trace[0] = '\0';
    assert(hfsm.reset(&job_fsm) == hfsm.OK);
    assert(strcmp(job.trace, "+Root +Idle ") == 0 && job_fsm.machine.queue_count == 0);
    assert(strcmp(hfsm.state(&mode_fsm)->name, "Auto") == 0);
    puts("queue, pause/go_on, cancel, timeout, reset and instance isolation: OK");
    cooperative_trace();
    cost_on_host(&job_fsm, &mode_fsm, &job);
    return 0;
}

// ! ========================= 私 有 函 数 实 现 ========================= ! //

static void note(HfsmMachine *machine, char operation)
{
    Job *job = hfsm_core.context(machine);
    if (!job->logging) return;
    size_t used = strlen(job->trace);
    int wrote = snprintf(job->trace + used, sizeof job->trace - used, "%c%s ",
                         operation, hfsm_core.dispatching(machine)->name);
    assert(wrote > 0 && (size_t)wrote < sizeof job->trace - used);
}

static void enter(HfsmMachine *machine)
{
    Job *job = hfsm_core.context(machine);
    note(machine, '+');
    if (hfsm_core.dispatching(machine) == job->nodes[Running]) {
        job->since_ms = job->now_ms;
        job->sampling_enabled = true;
    }
}

static void leave(HfsmMachine *machine)
{
    Job *job = hfsm_core.context(machine);
    note(machine, '-');
    if (hfsm_core.dispatching(machine) == job->nodes[Running])
        job->sampling_enabled = false;
}

static void act(HfsmMachine *machine)
{
    Job *job = hfsm_core.context(machine);
    ++job->actions;
    note(machine, '*');
}

static HfsmResult handle_job(HfsmMachine *machine, const HfsmEvent *event)
{
    Job *job = hfsm_core.context(machine);
    const HfsmState *here = hfsm_core.dispatching(machine);
    note(machine, '?');
    if (here == job->nodes[Idle] && event->id == Start) {
        job->remaining_ms = 30;
        return hfsm.res.transition(job->nodes[Running]);
    }
    if (here == job->nodes[Running] && event->id == SampleReady) {
        job->accepted_sample_ms = event->data.u32;
        return hfsm.res.transition(job->nodes[Done]);
    }
    if (here == job->nodes[Running] && event->id == Timeout)
        return hfsm.res.transition(job->nodes[Expired]);
    if (here == job->nodes[Paused] && event->id == Hold)
        return hfsm.res.handled();
    if (here == job->nodes[Work] && event->id == Hold) {
        unsigned used = job->now_ms - job->since_ms;
        job->remaining_ms = used >= job->remaining_ms ? 0 : job->remaining_ms - used;
        return hfsm.res.transition(job->nodes[Paused]);
    }
    if (here == job->nodes[Paused] && event->id == Resume) {
        if (!job->fresh_feedback) return hfsm.res.handled();
        return hfsm.res.transition(job->nodes[job->remaining_ms ? Running : Expired]);
    }
    if (here == job->nodes[Root] && event->id == Cancel)
        return hfsm.res.transition(job->nodes[Idle]);
    if (here == job->nodes[Done] && event->id == Stay)
        return hfsm.res.transition(job->nodes[Done]);
    return hfsm.res.ignore();
}

static HfsmResult handle_mode(HfsmMachine *machine, const HfsmEvent *event)
{
    const Mode *mode = hfsm_core.const_context(machine);
    if (event->id == SelectAuto) return hfsm.res.transition(mode->automatic);
    if (event->id == SelectManual) return hfsm.res.transition(mode->manual);
    return hfsm.res.ignore();
}

static void build_job(Hfsm *fsm, Job *job)
{
    static const struct { const char *name; int parent; } layout[StateCount] = {
        [Root] = {"Root", -1}, [Idle] = {"Idle", Root}, [Work] = {"Work", Root},
        [Running] = {"Running", Work}, [Paused] = {"Paused", Work},
        [Done] = {"Done", Root}, [Expired] = {"Expired", Root}
    };
    assert(hfsm.init(fsm, job) == hfsm.OK);
    for (unsigned i = 0; i < StateCount; ++i) {
        HfsmState *s = hfsm.add_state(fsm, layout[i].name);
        assert(s != NULL);
        if (layout[i].parent >= 0) hfsm.set_parent(s, job->nodes[layout[i].parent]);
        hfsm.set_handle(s, handle_job);
        hfsm.set_entry(s, enter);
        hfsm.set_exit(s, leave);
        hfsm.set_action(s, act);
        job->nodes[i] = s;
    }
    assert(hfsm.set_initial(fsm, job->nodes[Idle]) == hfsm.OK);
    assert(hfsm.start(fsm) == hfsm.OK);
}

static void build_mode(Hfsm *fsm, Mode *mode)
{
    assert(hfsm.init(fsm, mode) == hfsm.OK);
    HfsmState *manual = hfsm.add_state(fsm, "Manual");
    HfsmState *automatic = hfsm.add_state(fsm, "Auto");
    assert(manual && automatic);
    mode->manual = manual;
    mode->automatic = automatic;
    hfsm.set_handle(manual, handle_mode);
    hfsm.set_handle(automatic, handle_mode);
    assert(hfsm.set_initial(fsm, manual) == hfsm.OK);
    assert(hfsm.start(fsm) == hfsm.OK);
}

static void step(Hfsm *fsm, Event event)
{
    assert(hfsm.post(fsm, event, NULL) == hfsm.OK);
    assert(hfsm.process(fsm) == hfsm.OK);
}

static void cooperative_trace(void)
{
    static const struct {
        unsigned ms;
        Event mode_event, input;
        StateId expected;
        bool output;
    } frames[] = {
        {0, 0, 0, Idle, false}, {10, SelectAuto, Start, Running, true},
        {18, SelectManual, 0, Paused, false}, {32, 0, 0, Paused, false},
        {50, SelectAuto, 0, Running, true}, {68, 0, SampleReady, Done, false}
    };
    Hfsm mode_fsm, job_fsm;
    Mode mode;
    Job job = {0};
    build_mode(&mode_fsm, &mode);
    build_job(&job_fsm, &job);
    for (unsigned i = 0; i < sizeof frames / sizeof frames[0]; ++i) {
        job.now_ms = frames[i].ms;
        job.fresh_feedback = (job.now_ms == 50);
        bool was_auto = hfsm.state(&mode_fsm) == mode.automatic;
        if (frames[i].mode_event)
            assert(hfsm.post(&mode_fsm, frames[i].mode_event, NULL) == hfsm.OK);
        assert(hfsm.process(&mode_fsm) == hfsm.OK);
        bool is_auto = hfsm.state(&mode_fsm) == mode.automatic;

        Event event = frames[i].input;
        if (was_auto && !is_auto) event = Hold;
        if (!was_auto && is_auto && hfsm.state(&job_fsm) == job.nodes[Paused]) event = Resume;
        HfsmEventData data = {.u32 = job.now_ms};
        if (event) assert(hfsm.post(&job_fsm, event, &data) == hfsm.OK);
        assert(hfsm.process(&job_fsm) == hfsm.OK);
        bool applied = is_auto && job.sampling_enabled;
        assert(hfsm.state(&job_fsm) == job.nodes[frames[i].expected] && applied == frames[i].output);
        printf("%2u ms %s %s output=%d\n", job.now_ms, hfsm.state(&mode_fsm)->name,
               hfsm.state(&job_fsm)->name, applied);
    }
}

static void cost_on_host(Hfsm *job, Hfsm *mode, Job *context)
{
    const unsigned pairs = 500000;
    context->logging = false;
    clock_t start = clock();
    for (unsigned i = 0; i < pairs; ++i) {
        assert(hfsm.process(mode) == hfsm.OK);
        assert(hfsm.process(job) == hfsm.OK);
    }
    double ms = 1000.0 * (clock() - start) / CLOCKS_PER_SEC;
    printf("%u empty-queue pairs, clock elapsed %.1f ms\n", pairs, ms);
}
