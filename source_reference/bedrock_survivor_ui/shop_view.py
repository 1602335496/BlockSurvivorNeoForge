# -*- coding: utf-8 -*-
"""Wave shop layout and content shared by the Bedrock screen and its preview."""
from survivor.core import art, engine, tables, attributes, character_rules as roles
from survivor.ui import catalog

ITEM_SLOTS = 8
WEAPON_SLOTS = 6
TEX = "textures/survivor/"


class Element(object):
    __slots__ = ("name", "kind", "rect", "asset", "layer", "scale", "align", "border")

    def __init__(self, name, kind, rect, asset, layer, scale, align, border):
        self.name = name
        self.kind = kind
        self.rect = rect
        self.asset = asset
        self.layer = layer
        self.scale = scale
        self.align = align
        self.border = border


def _layout():
    parts = []

    def image(name, rect, asset, layer=41, border=4):
        parts.append(Element(name, "image", rect, asset, layer, 1, "", border))

    def label(name, rect, scale=1.15, align="left", layer=45):
        # Bedrock draws from the top of the label, even with centered text_alignment.
        # Shift only the text origin. Keep the rest of the box for glyph descenders.
        x, y, width, height = rect
        if not name.startswith("shop_detail"):
            inset = max(0.0, (height - 10.0 * scale) / 2.0)
            rect = x, y + inset, width, height - inset
        parts.append(Element(name, "label", rect, "", layer, scale, align, 0))

    def button(name, rect, skin="char_button", scale=1.15):
        parts.append(Element(name, "button", rect, skin, 44, 1, "", 4))
        label(name + "_text", rect, scale, "center", 46)

    label("shop_title", (16, 10, 290, 42), 2.1)
    image("shop_coin", (376, 18, 25, 25), art.GOLD_ICON, 43, 0)
    label("shop_mat", (408, 10, 125, 40), 1.95)
    button("btn_reroll", (562, 12, 166, 38))
    for i in range(engine.SHOP_SLOTS):
        x = 12 + 180 * i
        def key(prefix):
            return prefix + str(i)
        image(key("shop_slot"), (x, 62, 175, 240), TEX + "char_inset")
        image(key("shop_tier"), (x + 9, 74, 44, 44), TEX + "tier0", 42, 2)
        image(key("shop_ico"), (x + 13, 78, 36, 36), art.GOLD_ICON, 43, 0)
        label(key("shop_name"), (x + 59, 73, 109, 26), 1.36)
        label(key("shop_meta"), (x + 59, 93, 109, 32), 0.99)
        label(key("shop_detail"), (x + 11, 133, 153, 120), 1.09)
        button(key("shop_hit"), (x + 12, 257, 151, 34), "char_selected", 1.25)
        button(key("shop_lock"), (x + 4, 308, 167, 30), "char_toolbar", 1.06)

    image("shop_bag", (12, 358, 427, 114), TEX + "char_stone")
    image("shop_gear", (447, 358, 280, 114), TEX + "char_stone")
    label("shop_ilabel", (23, 365, 255, 23), 1.35)
    label("shop_wlabel", (458, 365, 182, 23), 1.35)
    label("shop_empty", (25, 398, 340, 45), 1.1)
    button("shop_items_page", (346, 364, 82, 25), scale=1)
    button("shop_weapons_page", (643, 364, 74, 25), scale=1)
    for i in range(ITEM_SLOTS):
        x = 23 + i * 50
        image("shop_islot%d" % i, (x, 398, 44, 44), TEX + "char_inset")
        image("shop_iico%d" % i, (x + 4, 402, 36, 36), art.GOLD_ICON, 43, 0)
    for i in range(WEAPON_SLOTS):
        x = 458 + i * 43
        name = "shop_whit%d" % i
        image("shop_wslot%d" % i, (x, 398, 40, 40), art.weapon_level_frame(1), 42)
        parts.append(Element(name, "button", (x, 398, 40, 40), "blank", 44, 1, "", 0))
        image("shop_wico%d" % i, (x + 4, 401, 32, 32), art.GOLD_ICON, 43, 0)
        label("shop_wlv%d" % i, (x + 1, 424, 36, 12), 0.92, "right")
    label("shop_sell_hint", (460, 442, 259, 21), 1.0)
    label("shop_notice", (17, 478, 420, 35), 1.22)
    button("shop_merge", (447, 478, 137, 35), "char_go")
    button("shop_sell", (590, 478, 137, 35))
    image("shop_sidebar", SIDEBARS["shop"], TEX + "shop_stats_primary", border=0)
    label("shop_stats_title", (751, 18, 100, 31), 1.55, "left")
    button("shop_sets", (855, 18, 80, 29), "char_button", 1.14)
    button("shop_primary", (751, 54, 88, 29), "blank", 1.22)
    button("shop_secondary", (846, 54, 89, 29), "blank", 1.22)
    parts.extend(stat_elements("shop"))
    button("btn_go", (739, 460, 208, 48), "char_go", 1.45)
    return parts


SIDEBARS = {"shop": (739, 12, 208, 439), "pause": (698, 18, 244, 432)}


def stat_rects(prefix, secondary):
    x, y, w, _ = SIDEBARS[prefix]
    for i in range(len(attributes.SECONDARY)):
        top = y + 82 + (15.6 * i if secondary else 19 * i + (4 if i else 0))
        left = x + (12 if secondary else 33)
        right = x + w - 12
        yield prefix + "_stat%d" % i, (left, top, right - left - 37, 15)
        yield prefix + "_value%d" % i, (right - 37, top, 37, 15)


def stat_elements(prefix):
    return [Element(name, "label", rect, "", 46, 1.15,
                    "right" if "_value" in name else "left", 0)
            for name, rect in stat_rects(prefix, True)]


ELEMENTS = _layout()


def page_count(entries, size):
    return max(1, (len(entries) + size - 1) // size)


def content(g, secondary=False, item_page=0, weapon_page=0, notice="", selected=None, group=None):
    text = {"shop_title": "商店  §7/  第 %d 波" % g.wave + ("  §c生命 %d" % g.max_hp if g.stat("hp_shop") else ""),
            "shop_mat": "§a%d" % g.gold, "btn_reroll_text": "刷新   ·   %d 材料" % g.reroll_price(),
            "btn_go_text": "出发  ·  第 %d 波" % (g.wave + 1),
            "shop_notice": "§e" + notice if notice else "",
            "shop_ilabel": "道具  §7%d" % len(g.items),
            "shop_wlabel": "武器  §7%d/%d" % (len(g.weapons), int(g.stats.get("weapon_slot"))),
            "shop_empty": "§7尚未持有道具", "shop_sell_hint": "§7选择武器可合成或出售"}
    textures, hidden = {}, set()
    for i, slot in enumerate(g.shop):
        suffix = str(i)
        weapon = slot["kind"] == "w"
        info = catalog.detail(1 if weapon else 0, slot["id"], slot.get("lvl"))
        tier = slot["lvl"] - 1 if weapon else tables.ITEMS[slot["id"]][1]
        textures["shop_tier" + suffix] = (art.weapon_level_frame(slot["lvl"]) if weapon
                                         else TEX + "tier%d" % min(3, tier))
        textures["shop_ico" + suffix] = info.icon
        text["shop_name" + suffix] = info.name
        text["shop_meta" + suffix] = ("§7", "§a", "§9", "§d")[min(3, tier)] + info.meta
        if weapon:
            meta = "%s  ·  %d 级" % (info.meta.split("  ·  ")[0], tier + 1)
            classes = weapon_classes(g, slot["id"])
            text["shop_meta" + suffix] = meta + ("\n" + classes if classes else "")
        text["shop_detail" + suffix] = info.info.replace(" / ", "\n          ") if weapon else info.info
        sold, locked = slot.get("sold"), slot.get("locked")
        currency = "最大生命" if g.stat("hp_shop") else "材料"
        cost = ("§a" if g.can_afford(slot["price"]) else "§c") + "%d %s" % (g.shop_cost(slot["price"]), currency)
        text["shop_hit" + suffix + "_text"] = "§7已购买" if sold else "§e已锁定" if locked else "购买  " + cost
        text["shop_lock" + suffix + "_text"] = "§e解锁" if locked else "锁定"
        if sold:
            hidden.update(("shop_lock" + suffix, "shop_lock" + suffix + "_text"))
    for i in range(len(g.shop), engine.SHOP_SLOTS):
        for prefix in ("shop_slot", "shop_tier", "shop_ico", "shop_name", "shop_meta",
                       "shop_detail", "shop_hit", "shop_lock"):
            hidden.add(prefix + str(i))
            hidden.add(prefix + str(i) + "_text")

    for entries, index, size, pager in ((g.items, item_page, ITEM_SLOTS, "shop_items_page"),
                                        (g.weapons, weapon_page, WEAPON_SLOTS, "shop_weapons_page")):
        pages = page_count(entries, size)
        index = min(index, pages - 1)
        text[pager + "_text"] = "%d/%d  >" % (index + 1, pages)
        if pages == 1:
            hidden.update((pager, pager + "_text"))
        for i in range(size):
            position = index * size + i
            if pager == "shop_items_page":
                if position < len(entries):
                    textures["shop_iico%d" % i] = art.survivor_item_texture(entries[position][0])
                else:
                    hidden.update(("shop_islot%d" % i, "shop_iico%d" % i))
            elif position < len(entries):
                w = entries[position]
                textures["shop_wslot%d" % i] = art.weapon_level_frame(w.lvl)
                textures["shop_wico%d" % i] = art.weapon_texture(w.wid)
                text["shop_wlv%d" % i] = "§e%d" % w.lvl
                if w is selected:
                    text["shop_wlv%d" % i] = "§a▶ §e%d" % w.lvl
            else:
                hidden.update(("shop_whit%d" % i, "shop_wslot%d" % i, "shop_wico%d" % i, "shop_wlv%d" % i))
    if g.items:
        hidden.add("shop_empty")
    if selected not in g.weapons:
        hidden.update(("shop_merge", "shop_merge_text", "shop_sell", "shop_sell_text"))
    else:
        classes = weapon_classes(g, selected.wid)
        text["shop_sell_hint"] = "%s  ·  %d 级" % (selected.name, selected.lvl)
        if classes:
            text["shop_sell_hint"] += "  ·  " + classes
        text["shop_sell_text"] = "出售  +%d 材料" % g.weapon_sale_price(selected)
        if g.stat("lock_current_weapons"):
            hidden.update(("shop_merge", "shop_merge_text", "shop_sell", "shop_sell_text"))
            text["shop_sell_hint"] += "  §7武器已锁定"
        elif g.equipped_merge_partner(selected) is not None:
            text["shop_merge_text"] = "合成  →  %d 级" % (selected.lvl + 1)
        else:
            hidden.add("shop_merge")
            if not selected.can_upgrade():
                reason = "已满级"
            elif not g._weapon_allowed(selected.wid, selected.lvl + 1, True):
                reason = "角色限制升级"
            else:
                reason = "需另一把同级同款"
            text["shop_merge_text"] = "§7" + reason

    sidebar(g, "shop", secondary, group, text, textures, hidden)
    return text, textures, hidden


def weapon_classes(g, wid):
    return "  ".join("§a%s %d" % (roles.CLASS_NAMES[key], g.weapon_set_counts[key])
                     for key in active_sets(g, wid))


def active_sets(g, wid=None):
    keys = roles.WEAPON_CLASSES[wid] if wid else g.weapon_set_counts
    return sorted((key for key in keys if g.weapon_set_counts.get(key, 0) >= 2),
                  key=lambda key: (-g.weapon_set_counts[key], roles.CLASS_NAMES[key]))


def cycle_set(g, current=None, step=1):
    groups = active_sets(g)
    if not groups:
        return None
    if current not in groups:
        return groups[0]
    return groups[(groups.index(current) + step) % len(groups)]


def set_rows(g, group):
    count = g.weapon_set_counts.get(group, 0)
    if count < 2:
        return []
    tiers = roles.CLASS_BONUSES[group]
    current = min(len(tiers) + 1, count)
    rows = [("§e%s  ·  羁绊计数" % roles.CLASS_NAMES[group], "§e%d" % count)]
    rows.append(("§a%d 把  ·  生效中" % current, ""))
    for key, amount in tiers[current - 2]:
        name, unit = attributes.TEXT[key]
        color = "§a" if amount > 0 else "§c"
        rows.append(("  " + color + name, "%s%+d%s" % (color, amount, "％" if unit == "pct" else "")))
    return rows


def sidebar(g, prefix, secondary, group, text, textures, hidden):
    groups = active_sets(g)
    if not groups:
        hidden.update((prefix + "_sets", prefix + "_sets_text"))
    if group is None:
        rows = stat_rows(g, secondary)
        title, toggle = "属性", "武器羁绊"
        left, right = ("主要", "§0次要") if secondary else ("§0主要", "次要")
        texture = prefix + ("_stats_secondary" if secondary else "_stats_primary")
    else:
        rows = set_rows(g, group)
        title, toggle = "武器羁绊", "查看属性"
        if len(groups) > 1:
            left, right = "‹ 上一类", "下一类 ›"
        else:
            left, right = "已激活", "1 类"
            hidden.update((prefix + "_primary", prefix + "_secondary"))
        texture = prefix + "_stats_sets"
    text[prefix + "_stats_title"] = title
    text[prefix + "_sets_text"] = toggle
    text[prefix + "_primary_text"], text[prefix + "_secondary_text"] = left, right
    textures[prefix + "_sidebar"] = TEX + texture
    for i in range(len(attributes.SECONDARY)):
        keys = (prefix + "_stat%d" % i, prefix + "_value%d" % i)
        if i < len(rows):
            text[keys[0]], text[keys[1]] = rows[i]
        else:
            hidden.update(keys)


def stat_rows(g, secondary):
    rows = [] if secondary else [("当前等级", str(g.level))]
    for key, name, unit in (attributes.SECONDARY if secondary else attributes.PRIMARY):
        value = g.stat(key)
        delta = value - engine.DEFAULT_STATS.get(key, 0)
        if key in attributes.LOWER_IS_BETTER:
            delta = -delta
        color = "§a" if delta > 0 else "§c" if delta < 0 else "§f"
        rows.append((color + attributes.label(key), color + engine.fmt_num(value)))
    return rows
