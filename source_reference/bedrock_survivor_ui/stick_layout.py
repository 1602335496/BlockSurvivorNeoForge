# -*- coding: utf-8 -*-
"""Joystick placement in the same logical canvas used by the battle HUD."""
from survivor.ui import layout as L

CONFIG = "survivor_joystick_v1"
DEFAULT = (66, 476, 100)
EDITOR_TOP = 80
BUTTONS = ("stick_smaller", "stick_larger", "stick_reset", "stick_cancel", "stick_save")
EDITOR = {
    "stick_toolbar": (10, 8, 940, 64),
    "stick_instruction": (24, 20, 300, 32),
    "stick_scale": (330, 24, 93, 28),
}
for i, name in enumerate(BUTTONS):
    width = (68, 68, 126, 104, 106)[i]
    x = (426, 502, 578, 712, 824)[i]
    EDITOR[name] = (x, 17, width, 44)
    EDITOR[name + "_text"] = L.button_label_rect(*EDITOR[name])


def placement(x, y, percent):
    percent = min(160, max(60, int(percent)))
    radius = L.HUD["stick_base"][2] * percent / 200.0
    x = min(L.DESIGN_W - radius - 4, max(radius + 4, x))
    bottom = L.DESIGN_H
    # Keep both the joystick and its touch margin clear of the hotbar and ESC.
    next_x, _, next_width, _ = L.HUD["hotbar_next"]
    for left, right, top in ((L.HUD["hotbar_x"], next_x + next_width, L.HUD["hotbar_y"]),
                             (L.HUD["btn_pause"][0], L.DESIGN_W, L.HUD["btn_pause"][1])):
        if left - radius - 16 < x < right + radius + 16:
            bottom = min(bottom, top - 16)
    y = min(bottom - radius - 4, max(EDITOR_TOP + radius, y))
    return x, y, percent


def load(saved):
    if isinstance(saved, dict):
        try:
            return placement(int(saved["x"]), int(saved["y"]), int(saved["size"]))
        except (KeyError, ValueError, TypeError, OverflowError):
            pass
    return DEFAULT
