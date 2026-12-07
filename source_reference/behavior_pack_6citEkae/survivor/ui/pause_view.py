# -*- coding: utf-8 -*-
"""Battle pause menu, in the same design coordinates as the shop."""
import math

from survivor.core import art, engine, tables
from survivor.ui import catalog
from survivor.ui import shop_view as shop

SCENE_SLOTS = 28
WEAPONS = 6
ITEMS = 12
ACTIONS = ("继续游戏", "重新开始", "结束本轮游戏", "图鉴", "设置", "返回主菜单")
CONFIRM = {1: "以相同角色和武器重新开局？", 2: "结束本轮并查看结算？", 5: "结束本轮并返回主菜单？"}
TIP = ("pause_tip", "pause_tip_icon", "pause_tip_name", "pause_tip_meta", "pause_tip_body", "pause_tip_price")


def _layout():
    parts = []

    def image(name, rect, skin, border=4, layer=41):
        parts.append(shop.Element(name, "image", rect, shop.TEX + skin, layer, 1, "", border))

    def label(name, rect, size=1.2, align="left"):
        x, y, w, h = rect
        inset = max(0, (h - 10 * size) / 2.0)
        parts.append(shop.Element(name, "label", (x, y + inset, w, h - inset), "", 46, size, align, 0))

    def button(name, rect, skin="char_button", size=1.15):
        parts.append(shop.Element(name, "button", rect, skin, 44, 1, "", 4))
        label(name + "_text", rect, size, "center")

    for i in range(SCENE_SLOTS):
        image("pause_scene%d" % i, (0, 0, 1, 1), "blank", 0, 3)
    label("pause_title", (26, 26, 220, 38), 2.5)
    label("pause_clock", (28, 70, 228, 22))
    for i in range(len(ACTIONS)):
        button("pause_action%d" % i, (24, 121 + i * 46, 222, 39),
               "char_go" if i == 0 else "char_button", 1.35)
    label("pause_message", (26, 95, 226, 19), 1)
    for stem, y, count in (("weapon", 28, WEAPONS), ("item", 156, ITEMS)):
        image("pause_" + stem + "_panel", (266, y, 418, 115 if stem == "weapon" else 201), "char_toolbar")
        label("pause_" + stem + "_title", (279, y + 8, 185, 25), 1.55)
        button("pause_" + stem + "_page", (611, y + 8, 60, 25), size=0.99)
        for i in range(count):
            x, top = 280 + (i % 6) * 65, y + 43 + (i // 6) * 57
            image("pause_%s_slot%d" % (stem, i), (x, top, 53, 51), "char_inset")
            image("pause_%s_icon%d" % (stem, i), (x + 6, top + 4, 41, 41), "blank", 0, 43)
            if stem == "weapon":
                label("pause_tier%d" % i, (x, top + 35, 48, 14), 1, "right")
        # Share the touch surface across a grid to keep the native UI control count low.
        parts.append(shop.Element("pause_" + stem + "_hold", "button",
                                  (280, y + 43, 378, 51 + 57 * ((count - 1) // 6)),
                                  "blank", 47, 1, "", 0))
    button("pause_sort", (473, 164, 130, 25), size=1)
    label("pause_hold_hint", (279, 361, 380, 24), 1.03)
    label("pause_item_empty", (281, 208, 380, 36), 1.1)
    image("pause_sidebar", shop.SIDEBARS["pause"], "pause_stats_primary", 0)
    label("pause_stats_title", (709, 26, 125, 28), 1.55, "left")
    button("pause_sets", (843, 25, 88, 29), size=1.14)
    for i, key in enumerate(("primary", "secondary")):
        button("pause_" + key, (709 + i * 112, 60, 106, 28), "blank", 1.22)
    parts.extend(shop.stat_elements("pause"))
    image("pause_route", (24, 462, 918, 63), "char_toolbar")
    label("pause_wave", (37, 469, 430, 21), 1.22)
    image("pause_track", (38, 502, 888, 6), "char_inset", 2)
    image("pause_progress", (38, 502, 888, 6), "char_go", 2, 42)
    image("pause_marker", (38, 493, 23, 23), "blank", 0, 43)
    for i in range(4):
        center = 49.5 + (4 + 5 * i) * 865.0 / 19
        label("pause_milestone%d" % i, (center - 12.5, 471, 25, 18), 1, "center")
    image("pause_tip", (698, 18, 244, 432), "char_toolbar", layer=50)
    image("pause_tip_icon", (711, 35, 46, 46), "blank", 0, 51)
    for name, rect, size in (("pause_tip_name", (765, 35, 164, 44), 1.35),
                             ("pause_tip_meta", (712, 94, 215, 32), 1.08),
                             ("pause_tip_body", (712, 138, 215, 245), 1.13),
                             ("pause_tip_price", (712, 410, 215, 25), 1.03)):
        parts.append(shop.Element(name, "label", rect, "", 52, size, "left", 0))
    return parts


ELEMENTS = _layout()


def inventory(g, stem, rarity):
    if stem == "weapon":
        return g.weapons
    return sorted(g.items, key=lambda row: -tables.ITEMS[row[0]][1]) if rarity else g.items


def equipment_detail(g, stem, entry):
    if stem == "item":
        return catalog.detail(0, entry[0])
    params = g._weapon_params(entry)
    rec = entry.rec()
    fmt = engine.fmt_num
    lines = ["伤害  %s" % fmt(params["dmg"]),
             "暴击  %s％  ·  ×%s" % (fmt(min(1, max(0, params["crit"])) * 100), fmt(params["critd"])),
             "攻击间隔  %.2f 秒" % (params["cd"] / engine.TICKS),
             "击退  %s" % fmt(params["kb"]), "射程  %s" % fmt(params["rmax"])]
    for key, caption in (("npj", "每次发射"), ("prc", "贯通"), ("bnc", "反弹")):
        if not params["melee"] and params[key] > (1 if key == "npj" else 0):
            lines.append("%s  %d" % (caption, params[key]))
    for stat, ratio in rec.get("sc", ()):
        lines.append("伤害加成  %s％ %s" % (fmt(ratio * 100), engine.stat_text(stat)[0]))
    lines.extend(rec.get("detail", ()))
    meta = "%s  ·  %d 级" % ("近战" if params["melee"] else "远程", entry.lvl)
    classes = shop.weapon_classes(g, entry.wid)
    if classes:
        meta += "\n羁绊  " + classes
    return catalog.Detail(entry.name, art.weapon_texture(entry.wid), meta,
                          "基础价格  %d 材料" % entry.cost(), "\n".join(lines))


def content(g, secondary=False, item_page=0, weapon_page=0, rarity=False, mode=None, damage=True,
            target_fps=120, measured_fps=None, group=None, sound_volume=100):
    text = {"pause_title": "战斗暂停", "pause_clock": "%s   §7/   剩余 %d 秒" % (g.char_name, int(math.ceil(g.time_left))),
            "pause_wave": ("无尽 · " if g.endless else "") + "危险 %d   §7/   §f第 %d 波" % (g.difficulty, g.wave),
            "pause_weapon_title": "武器   §7%d / %d" % (len(g.weapons), g.stat("weapon_slot")),
            "pause_item_title": "道具   §7%d" % len(g.items),
            "pause_sort_text": "按稀有度" if rarity else "按获得顺序", "pause_item_empty": "§7尚未持有道具",
            "pause_hold_hint": "§7长按武器或道具图标查看详情"}
    hidden, sprites = set(TIP), {"pause_marker": art.CHARACTER_DIR + g.char_id}
    actions = ACTIONS
    if mode == "settings":
        actions = ("返回暂停菜单", "伤害飘字   " + ("§a开" if damage else "§7关"),
                   "战斗帧率上限   §a%d 帧" % target_fps,
                   "音效音量   " + ("§a%d%%" % sound_volume if sound_volume else "§7静音"),
                   "自定义摇杆")
        text["pause_title"] = "战斗设置"
        text["pause_clock"] = ("最近战斗实测   %.0f FPS" % measured_fps if measured_fps is not None
                               else "继续战斗后测量帧率")
    elif mode in CONFIRM:
        text["pause_message"] = CONFIRM[mode]
        actions = ("取消", "确认" + ACTIONS[mode])
    for i in range(len(ACTIONS)):
        key = "pause_action%d" % i
        if i < len(actions):
            text[key + "_text"] = actions[i]
        else:
            hidden.update((key, key + "_text"))
    if mode not in CONFIRM:
        hidden.add("pause_message")
    if mode is not None or not (g.weapons or g.items):
        hidden.add("pause_hold_hint")
    items = inventory(g, "item", rarity)
    if items:
        hidden.add("pause_item_empty")
    for stem, entries, page, size in (("weapon", g.weapons, weapon_page, WEAPONS), ("item", items, item_page, ITEMS)):
        if not entries or mode is not None:
            hidden.add("pause_" + stem + "_hold")
        key = "pause_" + stem + "_page"
        pages = shop.page_count(entries, size)
        text[key + "_text"] = "%d/%d >" % (page + 1, pages)
        if pages == 1:
            hidden.update((key, key + "_text"))
        for i in range(size):
            at = page * size + i
            icon, slot = ("pause_%s_%s%d" % (stem, part, i) for part in ("icon", "slot"))
            if at >= len(entries):
                hidden.update((icon, slot))
                if stem == "weapon":
                    hidden.add("pause_tier%d" % i)
            elif stem == "weapon":
                sprites[slot] = art.weapon_level_frame(entries[at].lvl)
                sprites[icon] = art.weapon_texture(entries[at].wid)
                text["pause_tier%d" % i] = "§e%d" % entries[at].lvl
            else:
                sprites[icon] = art.survivor_item_texture(entries[at][0])
    shop.sidebar(g, "pause", secondary, group, text, sprites, hidden)
    offset = max(0, g.wave - 1) // g.total_waves * g.total_waves
    for i in range(4):
        text["pause_milestone%d" % i] = "§7%d" % (offset + (i + 1) * g.total_waves // 4)
    return text, sprites, hidden


def route_rects(g):
    fraction = (max(0, g.wave - 1) % g.total_waves) / float(max(1, g.total_waves - 1))
    distance = 865 * min(1, max(0, fraction))
    return (38, 502, distance + 12, 6), (38 + distance, 493, 23, 23)
