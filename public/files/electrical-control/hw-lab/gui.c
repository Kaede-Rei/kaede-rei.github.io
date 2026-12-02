/* Headless LVGL 8.3.11 display running without a board or file decoder */
#include "lvgl.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>

static lv_disp_draw_buf_t draw_buffer;
static lv_color_t pixels[96 * 8];
static lv_disp_drv_t display;
static unsigned flushes;
static lv_color_t image_data[8 * 8];
static lv_img_dsc_t image = {
    .header = { .cf = LV_IMG_CF_TRUE_COLOR, .w = 8, .h = 8 },
    .data_size = sizeof image_data,
    .data = (const uint8_t *)image_data
};

static void flush(lv_disp_drv_t *driver, const lv_area_t *area, lv_color_t *data)
{
    (void)area;
    (void)data;
    ++flushes;
    lv_disp_flush_ready(driver);
}

static void on_click(lv_event_t *event)
{
    lv_obj_t *label = lv_event_get_user_data(event);
    lv_label_set_text(label, "pending");
}

int main(void)
{
    lv_init();
    lv_disp_draw_buf_init(&draw_buffer, pixels, NULL, 96 * 8);
    lv_disp_drv_init(&display);
    display.hor_res = 96;
    display.ver_res = 64;
    display.draw_buf = &draw_buffer;
    display.flush_cb = flush;
    lv_disp_drv_register(&display);

    lv_obj_t *button = lv_btn_create(lv_scr_act());
    lv_obj_t *label = lv_label_create(button);
    lv_label_set_text(label, "idle");
    lv_obj_add_event_cb(button, on_click, LV_EVENT_CLICKED, label);
    lv_event_send(button, LV_EVENT_CLICKED, NULL);
    assert(strcmp(lv_label_get_text(label), "pending") == 0);

    lv_obj_t *icon = lv_img_create(lv_scr_act());
    for (unsigned i = 0; i < sizeof image_data / sizeof *image_data; ++i)
        image_data[i] = (i % 8 < i / 8) ? lv_color_white() : lv_color_black();
    lv_img_set_src(icon, &image);
    lv_img_set_pivot(icon, 4, 4);
    lv_img_set_zoom(icon, 384);
    lv_img_set_angle(icon, 450);
    assert(lv_img_get_zoom(icon) == 384 && lv_img_get_angle(icon) == 450);
    lv_tick_inc(40);
    lv_timer_handler();
    assert(flushes > 0);
    printf("LVGL event=%s; zoom=%u; angle=%u; flush=yes\n",
           lv_label_get_text(label), (unsigned)lv_img_get_zoom(icon), (unsigned)lv_img_get_angle(icon));
    return 0;
}
