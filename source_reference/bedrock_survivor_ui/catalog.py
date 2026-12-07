# -*- coding: utf-8 -*-
"""Read-only catalog views of the same tables used by the game."""
from survivor.core import art, engine, tables

CATEGORIES = ("道具", "武器", "怪物")
TABLES = (tables.ITEMS, tables.WEAPONS, tables.ENEMIES)
SORT_LABELS = (("稀有度", "价格"), ("最低等级", "价格"), ("类型", "生命"))
# The guide groups alternate states and evolution paths under one name.
ALT_FORMS = frozenset(form for forms in tables.ITEM_FORMS.values() for form in forms[1:])


class Detail(object):
    __slots__ = ("name", "icon", "meta", "price", "info")

    def __init__(self, name, icon, meta, price, info):
        self.name = name
        self.icon = icon
        self.meta = meta
        self.price = price
        self.info = info


def _intrinsic(record, category, sort):
    if category == 0:
        return record[2] if sort else record[1]
    if category == 1:
        level = min(record[2])
        return record[2][level].get("cost", 0) if sort else level
    return record[1] if sort else int(bool(record[13])) + 2 * int(bool(record[14]))


def ordered_ids(category, sort=0):
    table = TABLES[category]
    entries = (entry for entry in table if category != 0 or entry not in ALT_FORMS)
    return sorted(entries, key=lambda entry: (_intrinsic(table[entry], category, sort),
                                           table[entry][0], entry))


def levels(category, entry):
    if category == 0:
        return tables.ITEM_FORMS.get(entry, ())
    return sorted(tables.WEAPONS[entry][2]) if category == 1 else []


def icon(category, entry):
    if category == 0:
        return art.survivor_item_texture(entry)
    if category == 1:
        return art.weapon_texture(entry)
    return art.mob_texture(entry)


def detail(category, entry, tier=None):
    entry_icon = icon(category, entry)
    if category == 0:
        form = tier if tier in tables.ITEM_FORMS.get(entry, ()) else entry
        name, rarity, cost, _, stats, _, limit, _, _ = tables.ITEMS[form]
        loot, _, _, _, _, pack = tables.ITEM_ACCESS[form]
        lines = []
        for line in tables.ITEM_INFO[form]:
            color = "§f"
            for key, amount in stats:
                if tables.STAT_TEXT[key][0] in line and line.startswith(("+", "-")):
                    positive = amount < 0 if key in engine.attributes.LOWER_IS_BETTER else amount > 0
                    color = "§a" if positive else "§c"
                    break
            lines.append(color + line)
        if limit > 0:
            lines.append("§f每局最多 %d 件" % limit)
        meta = "  ·  ".join((("普通", "稀有", "史诗", "传说")[rarity], pack))
        price = "基础价格  %d 材料" % cost if loot else "不会在商店直接出售"
        return Detail(name, icon(0, form), meta, price, "\n".join(lines))

    if category == 1:
        name, _, meta, stats, extra = engine.start_weapon_display(entry, tier)
        names = ("伤害", "暴击", "攻击间隔", "击退", "射程")
        lines = ["%s  %s" % (label, value) for label, value in zip(names, stats.splitlines())]
        if extra:
            lines.extend(extra.splitlines())
        record = tables.WEAPONS[entry][2]
        cost = record[min(record) if tier is None else tier].get("cost", 0)
        return Detail(name, entry_icon, meta, "基础价格  %d 材料" % cost, "\n".join(lines))

    data = tables.ENEMIES[entry]
    meta = "首领怪物" if data[14] else "精英怪物" if data[13] else "普通怪物"
    lines = ["基础生命  %s" % engine.fmt_num(data[1]),
             "基础伤害  %s" % engine.fmt_num(data[5]),
             "基础移速  %s" % engine.fmt_num(data[3]),
             "基础护甲  %s" % engine.fmt_num(data[9])]
    if data[2] or data[6]:
        lines.extend(("随波次增长",
                      "生命  +%s / 波" % engine.fmt_num(data[2]),
                      "伤害  +%s / 波" % engine.fmt_num(data[6])))
    return Detail(data[0], entry_icon, meta, "", "\n".join(lines))
