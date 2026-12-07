# -*- coding: utf-8 -*-
"""Ordered player attributes shared by combat, equipment and both sidebars."""

PRIMARY = (
    ("stat_max_hp", "最大生命值", "int"),
    ("stat_hp_regeneration", "生命再生", "int"),
    ("stat_lifesteal", "生命窃取", "pct"),
    ("stat_percent_damage", "伤害", "pct"),
    ("stat_melee_damage", "近战伤害", "int"),
    ("stat_ranged_damage", "远程伤害", "int"),
    ("stat_elemental_damage", "元素伤害", "int"),
    ("stat_attack_speed", "攻击速度", "pct"),
    ("stat_crit_chance", "暴击率", "pct"),
    ("stat_engineering", "工程学", "int"),
    ("stat_range", "范围", "int"),
    ("stat_armor", "护甲", "int"),
    ("stat_dodge", "闪避", "pct"),
    ("stat_speed", "速度", "pct"),
    ("stat_luck", "幸运", "int"),
    ("stat_harvesting", "收获", "int"),
)

SECONDARY = (
    ("consumable_heal", "消耗性治疗", "int"),
    ("heal_when_pickup_gold", "材料治疗", "pct"),
    ("xp_gain", "获得经验", "pct"),
    ("pickup_range", "拾取范围", "pct"),
    ("items_price", "道具价格", "pct"),
    ("explosion_damage", "爆炸伤害", "pct"),
    ("explosion_size", "爆炸范围", "pct"),
    ("bounce", "反弹", "int"),
    ("piercing", "贯通", "int"),
    ("piercing_damage", "贯通伤害", "pct"),
    ("damage_against_bosses", "对头目伤害", "pct"),
    ("structure_attack_speed", "构建物的攻击速度", "pct"),
    ("structure_range", "构筑物范围", "int"),
    ("burning_cooldown_reduction", "燃烧速度", "pct"),
    ("burning_spread", "燃烧蔓延", "int"),
    ("knockback", "击退", "int"),
    ("chance_double_gold", "几率获得双倍材料", "pct"),
    ("free_rerolls", "免费刷新", "int"),
    ("trees", "树木", "int"),
    ("number_of_enemies", "敌人", "pct"),
    ("enemy_speed", "敌人速度", "pct"),
    ("reroll_price", "刷新价格", "pct"),
)

TEXT = {key: (name, unit) for key, name, unit in PRIMARY + SECONDARY}
LOWER_IS_BETTER = ("items_price", "enemy_speed", "reroll_price", "number_of_enemies")


def label(key):
    name, unit = TEXT[key]
    if key == "xp_gain":
        return "获得％经验"
    return ("％" if unit == "pct" else "") + name
