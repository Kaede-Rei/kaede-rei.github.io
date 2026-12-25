/* Chapter 10: heater power in W, temperature rise in K, period in seconds */
#include <math.h>
#include <stdio.h>

typedef struct {
    double kp, ki, kd, derivative_tau, tracking_tau;
    double min_power, max_power;
} PidConfig;

typedef struct {
    double integral_power, slope, previous_y;
} PidState;

typedef struct {
    double request, accepted;
} PidPower;

/* dt and tracking_tau are positive, derivative_tau is nonnegative
 * The power limiter represents the actuator for this bench simulation */
static PidPower pid_step(PidState *state, const PidConfig *cfg, double dt,
                         double reference, double y, double feedforward) {
    const double error = reference - y;
    const double raw_slope = (y - state->previous_y) / dt;
    state->slope += dt / (dt + cfg->derivative_tau) * (raw_slope - state->slope);
    const double request = feedforward + cfg->kp * error
                           + state->integral_power - cfg->kd * state->slope;
    const double accepted = fmin(cfg->max_power, fmax(cfg->min_power, request));
    state->integral_power += dt * (cfg->ki * error
                              + (accepted - request) / cfg->tracking_tau);
    state->previous_y = y;
    return (PidPower){request, accepted};
}

int main(void) {
    const PidConfig cfg = {2., 1., 0.05, 0.15, 0.4, 0., 1.5};
    const double dt = 0.1, pole = exp(-dt);
    double rise = 0., peak_request = 0.;
    PidState state = {.previous_y = rise};
    for (int k = 0; k < 120; ++k) {
        const PidPower power = pid_step(&state, &cfg, dt, 1., rise, 1.);
        if (power.accepted > cfg.max_power || power.accepted < cfg.min_power)
            return 1;
        peak_request = fmax(peak_request, power.request);
        const double disturbance = k >= 40 ? -0.3 : 0.;
        rise = pole * rise + (1 - pole) * (power.accepted + disturbance);
    }
    printf("peak request %.3f W, final temperature rise %.6f K\n", peak_request, rise);
    return fabs(rise - 1.) <= 0.02 ? 0 : 1;
}
