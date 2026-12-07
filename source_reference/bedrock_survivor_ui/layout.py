# -*- coding: utf-8 -*-
"""界面布局常量（设计画布 960x540）。

JSON UI 生成器、MC 界面适配器、离线预览三者共用这一份坐标，
避免"JSON 里写一套、Python 里再写一套"的漂移。
"""

import math
import re

from survivor.core import strikes

DESIGN_W = 960
DESIGN_H = 540

# 网易客户端控制树预留 250；仅同时挂载 HUD 与一个页面，并留出余量。
MAX_LIVE_CONTROLS = 240
BUTTON_LABEL_H = 20


def button_label_rect(x, y, w, h):
    return x, y + (h - BUTTON_LABEL_H) // 2, w, BUTTON_LABEL_H

# ---------------------------------------------------------------- 主菜单
HOME = {
    "home_scene": (0, 0, DESIGN_W, DESIGN_H),
    "home_title": (67, 91, 292, 146),
    "home_play": (68, 273, 292, 52),
    "home_catalog": (68, 335, 126, 42),
    "home_exit": (202, 335, 158, 42),
    "home_fps": (68, 387, 292, 42),
    "home_prizes": (68, 439, 292, 42),
}
HOME_BUTTONS = ("home_play", "home_catalog", "home_exit", "home_fps", "home_prizes")
HOME_CAPTIONS = {"home_play": "开始游戏", "home_catalog": "图鉴", "home_exit": "返回世界",
                 "home_fps": "战斗帧率上限", "home_prizes": "红石抽奖机"}
HOME_SKINS = {"home_play": "home_go", "home_catalog": "home_book", "home_exit": "home_exit",
              "home_fps": "home_fps", "home_prizes": "home_go"}


def home_label_rect(name):
    x, y, w, h = HOME[name]
    inset = 40 if name == "home_play" else 29
    line = 20 if name == "home_play" else 16
    return x + inset, y + (h - line) // 2, w - inset - 7, (h + line) // 2

# ---------------------------------------------------------------- 图鉴
CATALOG_COLS = 6
CATALOG_SLOTS = CATALOG_COLS * 4
CATALOG_TABS = ("catalog_items", "catalog_weapons", "catalog_enemies")
CATALOG_BUTTONS = ("catalog_back", "catalog_sort", "catalog_prev", "catalog_next",
                   "catalog_tier") + CATALOG_TABS
CATALOG = {
    "catalog_scene": (0, 0, DESIGN_W, DESIGN_H),
    "catalog_frame": (29, 22, 902, 496),
    "catalog_back": (48, 38, 108, 38),
    "catalog_title": (310, 34, 340, 44),
    "catalog_items": (226, 84, 164, 44),
    "catalog_weapons": (398, 84, 164, 44),
    "catalog_enemies": (570, 84, 164, 44),
    "catalog_tab_line": (236, 121, 144, 4),
    "catalog_grid": (48, 138, 449, 360),
    "catalog_detail": (505, 138, 407, 360),
    "catalog_sort": (63, 151, 181, 36),
    "catalog_count": (265, 150, 217, 38),
    "catalog_focus": (65, 195, 63, 60),
    "catalog_prev": (65, 455, 106, 32),
    "catalog_page_num": (185, 454, 175, 34),
    "catalog_next": (375, 455, 106, 32),
    "catalog_detail_frame": (529, 163, 92, 92),
    "catalog_detail_icon": (541, 175, 68, 68),
    "catalog_name": (636, 161, 253, 40),
    "catalog_meta": (637, 201, 250, 29),
    "catalog_price": (637, 226, 250, 27),
    "catalog_divider": (529, 267, 356, 3),
    "catalog_info": (529, 284, 362, 178),
    "catalog_tier": (697, 450, 188, 36),
}


def catalog_slot_rect(index):
    return (65 + index % CATALOG_COLS * 71, 195 + index // CATALOG_COLS * 63, 63, 60)


def catalog_icon_rect(index):
    x, y, w, h = catalog_slot_rect(index)
    return (x + 9, y + 7, w - 18, h - 14)


def catalog_label_rect(name):
    x, y, w, h = CATALOG[name]
    return (x, y + (h - 16) // 2, w, (h + 16) // 2)

# 世界内精灵池
ENEMY_SLOTS = 60
BULLET_SLOTS = 30
GROUND_SLOTS = 48
DMG_SLOTS = 10
PLAYER_SIZE = 44
BATTLE_WEAPON_SLOTS = strikes.ORBIT_SLOTS
ATTACK_SLOTS = 6
IMPACT_SLOTS = 6

HOTBAR_SLOTS = 6

# ---------------------------------------------------------------- HUD
HUD = {
    "hp_bg": (20, 8, 158, 32),
    "hp_text": (41, 10, 131, 16),
    "hp_fill": (26, 30, 146, 5),
    "wave_panel": (380, 6, 200, 46),
    "wave_text": (380, 9, 200, 22),
    "time_text": (380, 29, 200, 18),
    "mat_icon": (666, 8, 20, 20),
    "mat_text": (690, 10, 90, 18),
    "lvl_text": (801, 10, 134, 16),
    "xp_bg": (782, 8, 158, 32),
    "xp_fill": (788, 30, 146, 5),
    "kill_text": (666, 30, 120, 16),
    "notice": (280, 444, 400, 20),
    "hotbar_x": 348,
    "hotbar_y": 484,
    "hotbar_step": 44,
    "hotbar_size": 40,
    "hotbar_next": (614, 486, 36, 36),
    "btn_pause": (884, 488, 64, 40),
    "stick_base": (14, 424, 104, 104),
    "stick_knob": (46, 456, 44, 44),
}

def hp_display(hud):
    maximum = max(0, int(hud["max_hp"]))
    hp = max(0.0, min(float(maximum), hud["hp"]))
    ratio = hp / maximum if maximum else 0.0
    return "%d / %d" % (int(math.ceil(hp)), maximum), HUD["hp_fill"][2] * ratio


def xp_display(hud):
    current, target = hud["xp"], hud["next_xp"]
    ratio = max(0.0, min(1.0, current / float(target))) if target > 0 else 0.0
    label = "%d级  %d/%d" % (hud["level"], max(0, current), target)
    return label, HUD["xp_fill"][2] * ratio


# ---------------------------------------------------------------- 角色选择
CHAR_COLS = 12
CHAR_SLOTS = CHAR_COLS * 2
CHAR_GEAR_SLOTS = 5
CHAR_GEAR_HOLD_SECONDS = 0.2
CHAR_PICKER = {
    "char_header": (28, 18, 904, 54),
    "char_back": (48, 29, 92, 30),
    "char_title": (256, 28, 448, 35),
    "char_detail": (28, 84, 670, 224),
    "char_portrait_frame": (44, 96, 194, 128),
    "char_portrait": (81, 100, 120, 120),
    "char_name": (253, 96, 426, 30),
    "char_traits": (253, 133, 426, 167),
    "char_gear_panel": (44, 229, 194, 71),
    "char_gear": (51, 232, 112, 20),
    "char_gear_hint": (53, 262, 176, 24),
    "char_gear_prev": (165, 231, 32, 22),
    "char_gear_next": (200, 231, 32, 22),
    "char_gear_tip": (244, 90, 446, 211),
    "char_gear_tip_title": (257, 102, 418, 27),
    "char_gear_tip_body": (257, 139, 418, 152),
    "char_options": (708, 84, 224, 224),
    "char_option_title": (721, 106, 198, 24),
    "char_diff_minus": (721, 143, 38, 35),
    "char_diff_plus": (881, 143, 38, 35),
    "char_difficulty": (761, 147, 118, 26),
    "char_remove": (721, 190, 80, 36),
    "char_fuse": (805, 190, 114, 36),
    "char_confirm": (721, 239, 198, 44),
    "char_roster": (28, 320, 904, 204),
    "char_roster_title": (52, 333, 392, 22),
    "char_page_caption": (451, 334, 213, 22),
    "char_prev": (679, 326, 108, 34),
    "char_next": (802, 326, 108, 34),
}


def char_slot_rect(index):
    return (51 + (index % CHAR_COLS) * 72, 367 + (index // CHAR_COLS) * 73, 64, 64)


def char_icon_rect(index):
    x, y, w, h = char_slot_rect(index)
    return x + 6, y + 6, w - 12, h - 12


def char_gear_rect(index):
    return 51 + index * 37, 258, 34, 34


def char_gear_icon_rect(index):
    x, y, w, h = char_gear_rect(index)
    return x + 5, y + 5, w - 10, h - 10


CHAR_BUTTONS = ("char_back", "char_diff_minus", "char_diff_plus",
                "char_confirm", "char_remove", "char_fuse", "char_prev", "char_next", "char_gear_prev", "char_gear_next")
CHAR_GEAR_TIP = ("char_gear_tip", "char_gear_tip_title", "char_gear_tip_body")

# Keep signed numbers, decimal values and percentages together when wrapping.
_TRAIT_TOKEN = re.compile(u"§.|[+-]?[0-9]+(?:\\.[0-9]+)?[％%]?|[A-Za-z]+|.")


def fit_character_traits(traits, width, height):
    """Fit all traits in a single label, using its size in logical UI pixels."""
    encoded = bool(traits and isinstance(traits[0], bytes))
    paragraphs = [_TRAIT_TOKEN.findall(t.decode("utf-8") if encoded else t) for t in traits]
    scale = 2.0
    while True:
        lines = []
        for tokens in paragraphs:
            color, line, used = u"§f", [], 0
            for token in tokens:
                if token.startswith(u"§"):
                    color = token
                    line.append(color)
                    continue
                advance = sum(6 if ord(c) < 128 else 10 for c in token)
                if used and (used + advance) * scale > width - 4:
                    lines.append(u"".join(line))
                    line, used = [color], 0
                if not line:
                    line.append(color)
                line.append(token)
                used += advance
            lines.append(u"".join(line))
        if len(lines) * 11 * scale <= height - 3:
            break
        scale *= 0.94
    text = u"\n".join(lines)
    return (text.encode("utf-8") if encoded else text), scale

# ---------------------------------------------------------------- 起始武器选择
START_WEAPON_SLOTS = 9
START_PICKER = {
    "start_header": (42, 18, 876, 54),
    "start_back": (60, 30, 95, 30),
    "start_title": (250, 28, 460, 34),
    "start_character": (42, 86, 519, 286),
    "start_portrait_frame": (62, 106, 153, 194),
    "start_portrait": (67, 131, 143, 143),
    "start_character_name": (230, 106, 312, 32),
    "start_traits": (230, 146, 312, 157),
    "start_gear_panel": (62, 312, 479, 47),
    "start_gear_label": (75, 324, 130, 24),
    "start_details": (574, 86, 344, 286),
    "start_weapon_frame": (594, 106, 66, 66),
    "start_weapon_icon": (604, 116, 46, 46),
    "start_weapon_name": (675, 110, 225, 28),
    "start_weapon_meta": (675, 142, 225, 24),
    "start_stat_labels": (596, 184, 113, 106),
    "start_stats": (716, 184, 182, 106),
    "start_random_hint": (596, 186, 302, 80),
    "start_weapon_extra": (596, 292, 302, 35),
    "start_confirm": (594, 328, 304, 30),
    "start_inventory": (42, 386, 876, 132),
    "start_inventory_title": (63, 399, 390, 22),
    "start_page": (587, 400, 128, 21),
    "start_prev": (726, 396, 77, 28),
    "start_next": (814, 396, 82, 28),
}
START_BUTTONS = ("start_back", "start_confirm", "start_prev", "start_next")


def start_weapon_rect(index, count=START_WEAPON_SLOTS + 1):
    step = 80
    return (DESIGN_W - count * step) // 2 + index * step, 435, 80, 61


def start_weapon_slot_rect(index, count=START_WEAPON_SLOTS + 1):
    x, y, _, h = start_weapon_rect(index, count)
    return x + 10, y, 60, h


def start_weapon_icon_rect(index, count=START_WEAPON_SLOTS + 1):
    x, y, _, _ = start_weapon_rect(index, count)
    return x + 22, y + 10, 36, 36


def start_weapon_name_rect(index, count=START_WEAPON_SLOTS + 1):
    x, y, w, _ = start_weapon_rect(index, count)
    return x, y + 61, w, 18


def start_gear_rect(index):
    return 207 + index * 47, 318, 35, 35


def start_gear_icon_rect(index):
    x, y, w, h = start_gear_rect(index)
    return x + 4, y + 4, w - 8, h - 8


# ---------------------------------------------------------------- 通用菜单
MENU_PANEL = (90, 36, 780, 468)
MENU_TITLE = (110, 44, 740, 30)
MENU_HINT = (110, 478, 740, 20)
MENU_CLOSE = (800, 46, 56, 26)

# ---------------------------------------------------------------- 结算
OVER_PANEL = (240, 120, 480, 300)
OVER_TITLE = (260, 132, 440, 36)
OVER_INFO = (270, 180, 420, 84)
BTN_ENDLESS = (270, 266, 420, 40)
BTN_PRIZES = (270, 370, 420, 35)
BTN_AGAIN = (270, 320, 190, 40)
BTN_QUIT = (500, 320, 190, 40)

LAYERS = {
    "floor": 0,
    "ground": 3,
    "enemy": 4,
    "bullet": 6,
    "player": 7,
    "attack": 8,
    "battle_weapon": 9,
    "impact": 10,
    "dmg": 11,
    "hud": 20,
    "hud_text": 22,
    "stick": 24,
    "menu_dim": 40,
    "menu": 41,
    "menu_text": 43,
    "menu_btn": 44,
    "tooltip": 60,
}
