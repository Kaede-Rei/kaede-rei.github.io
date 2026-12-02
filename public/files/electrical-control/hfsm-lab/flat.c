#include "hfsm.h"
#include <assert.h>
#include <stdio.h>

// ! ========================= 变 量 声 明 ========================= ! //

#define STATES(SX) SX(Idle) SX(Requested) SX(Sampling) SX(Done)
#define EVENTS(EX) EX(Start) EX(Accepted) EX(SampleReady) EX(Release)
#define EX(name) EV_##name,
typedef enum { EV_None = 0, EVENTS(EX) } Event;
#undef EX

#define SX(name) static const HfsmState s_##name;
STATES(SX)
#undef SX

// ! ========================= 私 有 函 数 声 明 ========================= ! //

static HfsmResult handle(HfsmMachine *machine, const HfsmEvent *event);

// ! ========================= 接 口 函 数 实 现 ========================= ! //

int main(void)
{
    Hfsm task;
    const Event events[] = {EV_Start, EV_Accepted, EV_SampleReady, EV_Release};
    const HfsmState *path[] = {&s_Requested, &s_Sampling, &s_Done, &s_Idle};

    assert(hfsm.init(&task, NULL) == hfsm.OK);
    assert(hfsm.set_initial(&task, &s_Idle) == hfsm.OK);
    assert(hfsm.start(&task) == hfsm.OK);
    printf("%s", hfsm.state(&task)->name);
    for (unsigned i = 0; i < sizeof events / sizeof events[0]; ++i) {
        assert(hfsm.post(&task, events[i], NULL) == hfsm.OK);
        assert(hfsm.process(&task) == hfsm.OK);
        assert(hfsm.state(&task) == path[i]);
        printf(" -> %s", hfsm.state(&task)->name);
    }
    puts("");
    return 0;
}

// ! ========================= 私 有 函 数 实 现 ========================= ! //

#define SX(item) static const HfsmState s_##item = {.name = #item, .handle = handle};
STATES(SX)
#undef SX

static HfsmResult handle(HfsmMachine *machine, const HfsmEvent *event)
{
    const HfsmState *from = hfsm_core.state(machine);
    if (from == &s_Idle && event->id == EV_Start) return hfsm.res.transition(&s_Requested);
    if (from == &s_Requested && event->id == EV_Accepted) return hfsm.res.transition(&s_Sampling);
    if (from == &s_Sampling && event->id == EV_SampleReady) return hfsm.res.transition(&s_Done);
    if (from == &s_Done && event->id == EV_Release) return hfsm.res.transition(&s_Idle);
    return hfsm.res.ignore();
}
