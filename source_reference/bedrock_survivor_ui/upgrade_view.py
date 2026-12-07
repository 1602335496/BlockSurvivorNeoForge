# -*- coding: utf-8 -*-
"""Wave-end upgrade cards shared by the game and the offline preview."""
from survivor.core import art, engine, tables
from survivor.ui.shop_view import Element, TEX


ICONS = {
    "accuracy": "compass_item", "armor": "copper_chestplate",
    "attack_speed": "sugar", "crit_chance": "spyglass", "crit_damage": "diamond_sword",
    "damage": "iron_sword", "dodge": "leather_boots", "elemental_damage": "blaze_rod",
    "engineering": "comparator", "harvesting": "seeds_wheat", "health": "apple_golden",
    "health_regeneration": "ghast_tear", "lifesteal": "redstone_dust", "luck": "rabbit_foot",
    "melee_damage": "stone_sword", "percent_damage": "netherite_sword",
    "range": "spectral_arrow", "ranged_damage": "bow_standby", "speed": "feather",
    "weapon_slot": "hopper",
}
TIERS = ("§7普通", "§a稀有", "§9史诗", "§d传说")


def _layout():
    parts = []

    def image(name, x, y, w, h, asset, layer, border=0):
        parts.append(Element(name, "image", (x, y, w, h), asset, layer, 1, "", border))

    def label(name, x, y, w, h, scale, align="left"):
        parts.append(Element(name, "label", (x, y, w, h), "", 46, scale, align, 0))

    image("up_header", 50, 57, 860, 69, TEX + "char_toolbar", 41, 4)
    image("up_book", 68, 69, 44, 44, art.item_texture("book_enchanted"), 42)
    label("up_title", 126, 72, 390, 43, 2.55)
    label("up_progress", 539, 80, 347, 28, 1.45, "right")
    for i in range(engine.UPGRADE_CHOICES):
        x = 50 + i * 218
        s = str(i)
        parts.append(Element("up_hit" + s, "button", (x, 145, 206, 264),
                             "char_inset", 41, 1, "", 4))
        label("up_tier" + s, x + 15, 160, 120, 22, 1.24)
        label("up_key" + s, x + 152, 160, 36, 22, 1.24, "right")
        image("up_frame" + s, x + 63, 189, 80, 80, TEX + "tier0", 42, 2)
        image("up_ico" + s, x + 74, 200, 58, 58, art.item_texture("book_normal"), 43)
        label("up_name" + s, x + 8, 282, 190, 31, 2.1, "center")
        label("up_desc" + s, x + 6, 321, 194, 28, 1.55, "center")
        image("up_base" + s, x + 12, 362, 182, 33, TEX + "char_toolbar", 42, 4)
        label("up_compare" + s, x + 14, 371, 178, 20, 1.13, "center")
    label("up_hint", 50, 439, 860, 34, 1.4, "center")
    return parts


ELEMENTS = _layout()


def content(game):
    labels = {"up_title": "选择强化",
              "up_progress": "第 %d 波   §a剩余 %d 次强化" % (game.wave, game.pending_levels),
              "up_hint": "§7点击卡片或按数字键 1–%d 选择" % len(game.choices)}
    sprites = {}
    hidden = set()
    for i in range(engine.UPGRADE_CHOICES):
        s = str(i)
        if i >= len(game.choices):
            hidden.update(p.name for p in ELEMENTS if p.name.endswith(s))
            continue
        uid, lvl = game.choices[i]
        name, levels = tables.UPGRADES[uid]
        effects = levels[lvl][1]
        tier = max(0, min(len(TIERS) - 1, lvl - 1))
        labels["up_tier" + s] = TIERS[tier]
        labels["up_key" + s] = "§7[%d]" % (i + 1)
        labels["up_name" + s] = name
        sprites["up_frame" + s] = TEX + "tier%d" % tier
        sprites["up_ico" + s] = art.item_texture(ICONS.get(uid[8:], "book_normal"))
        gains, comparisons = [], []
        for key, amount in effects:
            title, kind = engine.stat_text(key)
            unit = "％" if kind == "pct" else ""
            current = game.stat(key)
            updated = game.stat(key, amount)
            delta = updated - current
            gains.append("%s%s%s %s" % ("+" if delta >= 0 else "", engine.fmt_num(delta), unit, title))
            comparisons.append("%s%s  →  %s%s" % (engine.fmt_num(current), unit,
                                                   engine.fmt_num(updated), unit))
        labels["up_desc" + s] = "§a" + " / ".join(gains)
        labels["up_compare" + s] = "§7属性  §f" + " / ".join(comparisons)
    return labels, sprites, hidden
