# -*- coding: utf-8 -*-
"""Brotato 玩法核心（纯 Python，不依赖 Minecraft API）。

设计目标：与 Brotato 基础游戏（crash zone，20 波）的数值/玩法 1:1 对齐。
坐标单位 = Brotato 像素，地图 2048x1536，屏幕视野 1000x562。
UI 层（survivor/ui/survivor_main.py）只负责把这里的状态画出来。
"""

from collections import Counter, deque
import itertools
import math
import random

from . import tables as T
from . import progression, strikes, attributes, equipment, structures, pets, character_rules as roles

# 当前可选名册，顺序来自《人物列表.xlsx》。恢复角色时将其 ID 加回这里。
MAX_FUSION = 10
CHARACTER_ROSTER = (
    "character_well_rounded",  # 全能者
    "character_brawler",  # 斗士
    "character_crazy",  # 狂人
    "character_ranger",  # 游侠
    "character_mage",  # 法师
    "character_chunky",  # 大壮
    "character_old",  # 老叟
    "character_lucky",  # 幸运星
    "character_mutant",  # 异变体
    "character_generalist",  # 博学家
    "character_loud",  # 大嗓门
    "character_multitasker",  # 多面手
    "character_wildling",  # 野人
    "character_pacifist",  # 和平主义者
    "character_gladiator",  # 角斗士
    "character_saver",  # 节俭者
    "character_sick",  # 病人
    "character_farmer",  # 农夫
    "character_ghost",  # 幽灵
    "character_speedy",  # 飞毛腿
    "character_entrepreneur",  # 企业家
    "character_engineer",  # 工程师
    "character_explorer",  # 探险家
    "character_doctor",  # 医生
    "character_artificer",  # 技工
    "character_streamer",  # 网络主播
    "character_glutton",  # 暴食
    "character_jack",  # 杰克
    "character_lich",  # 巫妖
    "character_apprentice",  # 学徒
    "character_fisherman",  # 渔夫
    "character_golem",  # 魔像
    "character_king",  # 国王
    "character_renegade",  # 叛徒
    "character_one_arm",  # 独臂
    "character_bull",  # 公牛
    "character_soldier",  # 士兵
    "character_masochist",  # 受虐狂
    "character_knight",  # 骑士
    "character_demon",  # 恶魔
    "character_baby",  # 宝宝
    "character_vagabond",  # 流浪汉
    "character_technomage",  # 科技法师
    "character_vampire",  # 吸血鬼
    "character_wounded",  # 伤者
)

TICKS = 60.0
MAP_W = 2048.0
MAP_H = 1536.0
VIEW_W = 1000.0
VIEW_H = 562.0

PLAYER_BASE_SPEED = 450.0
PLAYER_RADIUS = 18.0
MIN_COOLDOWN = 2.0
MIN_RANGE = 25.0
DETECTION_RANGE = 200.0
MIN_SWEEP_DISTANCE = 250.0
PICKUP_BASE_RADIUS = 150.0
MAX_GOLD = 50
MIN_GOLD_CHANCE = 0.5

WAVE_COUNT = 20
MAX_WEAPON_SLOTS = 6
SHOP_SLOTS = 4
UPGRADE_CHOICES = 4

DEFAULT_STATS = {
    "stat_max_hp": 10.0,
    "weapon_slot": 6.0,
    "harvesting_growth": 5.0,
}

# 敌人大类（用于 AI 走向与外观）
RANGED_AI = ("shooting", "spitter", "invoker", "predator", "crab", "eel",
             "jellyfish", "anglerfish", "pufferfish")
CHARGE_AI = ("charging", "charger", "rhino", "croc", "mantis", "giant",
             "carnivorus", "brachiosaurus", "silesaurus", "therizinosaurus",
             "stintaosaurus", "baby_trex", "giant_isopod")
SPAWN_AI = ("spawning", "spawner", "mom")
STATIC_AI = ("0",)
NEUTRAL = ("tree",)
TREE_STATS = ("橡树", 10, 5, 0, 0, 0, 0, 3, 1, 0, 0, 1.0, 0.2, 0, 0, "", 0)


def _follow_axis(origin, player, extent, arena_extent):
    center = player - extent / 2.0
    slack = extent * 0.12
    target = min(max(origin, center - slack), center + slack)
    return max(0.0, min(arena_extent - extent, target))


def armor_coef(armor):
    """RunData.get_armor_coef"""
    p = 10.0 / (10.0 + abs(armor) / 1.5)
    if armor < 0:
        return (1.0 - p) + 1.0
    return p


def hp_regen_interval(regen):
    if regen <= 0:
        return 99.0
    return 5.0 / (1.0 + abs(regen - 1.0) / 2.25)


def fmt_num(v):
    if abs(v - round(v)) < 1e-6:
        return str(int(round(v)))
    return ("%.2f" % v).rstrip("0").rstrip(".")


def stat_text(key):
    special = {"stat_levels": "当前等级", "stat_curse": "诅咒", "arrow_scaling": "本箭选中的属性"}
    return T.STAT_TEXT.get(key, (special.get(key, key), "int"))


def _label_for(key, custom):
    table = SPECIAL_LABEL
    if custom and custom in table:
        return table[custom]
    if key in table:
        return table[key]
    if key.startswith("effect_") and key[7:] in table:
        return table[key[7:]]
    return ""


def describe_effect(key, value):
    """把一条 effect 变成中文说明，如 +8 最大生命 / +5% 攻速。

    未知的非 stat 键返回空串（宁可不显示，也不要把内部键名甩到界面上）。
    """
    if key in ("effect_increase_stat_gains", "effect_reduce_stat_gains",
                "increase_stat_gains", "reduce_stat_gains"):
        return "属性收益 %s%d%%" % ("+" if value >= 0 else "", value)
    if key in T.STAT_TEXT or key.startswith("stat_"):
        name, kind = stat_text(key)
        if not name or name == key:
            return ""
        if kind == "pct":
            return "%s%s％ %s" % ("+" if value >= 0 else "", fmt_num(value), name)
        return "%s%s %s" % ("+" if value >= 0 else "", fmt_num(value), name)
    label = _label_for(key, "")
    if label:
        if value and abs(value) != 1:
            return "%s %s" % (label, fmt_num(value))
        return label
    return ""


SPECIAL_LABEL = {
    "starting_weapon_specialty": "持有起始武器池中的武器时",
    "stats_on_level_up": "升级时",
    "stats_end_of_wave": "每波结束",
    "stats_next_wave": "下一波临时",
    "temp_stats_while_not_moving": "静止时",
    "temp_stats_per_interval": "周期临时",
    "temp_stats_on_hit": "命中时临时",
    "starting_weapon": "起始武器",
    "starting_item": "起始道具",
    "weapon_class_bonus": "武器专精",
    "unique_weapon_effects": "唯一武器",
    "weapon_scaling_stats": "武器倍率",
    "heal_on_dodge": "闪避回血",
    "dmg_on_dodge": "闪避反击",
    "dmg_when_pickup_gold": "拾取材料时伤害",
    "dmg_when_death": "死亡时伤害",
    "gold_on_crit_kill": "暴击击杀掉落",
    "consumable_stats_while_max": "消耗品满时",
    "gain_stat_for_equipped_item_with_stat": "按装备叠加",
    "structures_cooldown_reduction": "炮台冷却",
    "upgrade_random_weapon": "随机升级武器",
    "dodge_cap": "闪避上限",
    "weapon_slot": "武器槽",
    "minimum_weapons_in_shop": "商店武器保底",
    "destroy_weapons": "摧毁武器",
    "no_melee_weapons": "不能使用近战武器",
    "fog_of_war_permanent": "永久迷雾",
    "burn_weapon": "燃烧武器",
    "beast_master_effect": "野兽大师",
    "boosted_wanted_item_tag": "偏好道具",
    "explode_on_death": "死亡爆炸",
    "explode_on_consumable": "开箱爆炸",
    "instant_gold_attracting": "材料立即吸附",
    "wandering_bot": "浮游机器人",
    "trees": "树木",
    "one_shot_trees": "一击砍树",
    "tree_turrets": "树木炮台",
    "effect_turret": "炮台",
    "projectiles_on_death": "死亡弹幕",
    "gain_pct_gold_start_wave": "开波材料",
    "hp_start_wave": "开波回血",
    "hp_start_next_wave": "下波回血",
    "remove_speed": "减速",
    "torture": "折磨",
    "item_box_gold": "箱子材料",
    "minimum_weapon_in_shop": "商店武器保底",
    "max_weapons": "武器上限",
    "no_weapons": "不能使用武器",
    "mute_ton_on_equip_chance": "装备变异几率",
}


def describe_special(key, value, custom):
    key = key or ""
    custom = custom or ""
    label = SPECIAL_LABEL.get(custom) or SPECIAL_LABEL.get(key) or ""
    if custom == "equipment_rule":
        rule = {"weapon_slot": "可装备武器数", "lose_hp_per_second": "每秒失去生命",
                "hit_protection": "抵挡受击次数", "hp_cap": "锁定当前最大生命值",
                "speed_cap": "锁定当前速度", "burn_chance": "命中时有几率引燃",
                "effect_weapon_class_bonus": "武器专精", "map_size": "场地大小",
                "projectiles": "额外发射弹丸"}.get(key.lower()) or label
        return ("%s %s" % (rule, fmt_num(value)) if value else rule) if rule else ""
    if custom in ("effect_max_weapons", "effect_no_weapons"):
        return "可装备 %d 把武器" % value
    if key.startswith("item_"):
        it = T.ITEMS.get(key)
        return "起始道具：" + (it[0] if it else key)
    if key.startswith("weapon_"):
        wid = key.rsplit("_", 1)[0]
        w = T.WEAPONS.get(wid)
        return "起始武器：" + (w[0] if w else key)
    if key.startswith("stat_") or key in T.STAT_TEXT or key in ("knockback", "xp_gain"):
        base = describe_effect(key, value)
        return (label + " " + base) if label else base
    if label:
        if value:
            return "%s %s" % (label, fmt_num(value))
        return label
    if not key and custom and custom in SPECIAL_LABEL:
        return SPECIAL_LABEL[custom]
    return ""


def describe_item(iid):
    it = T.ITEMS.get(iid)
    if not it:
        return ""
    parts = list(T.ITEM_INFO[iid])
    if it[6] > 0:
        parts.append("每局最多 %d 件" % it[6])
    return "，".join(parts)


def describe_weapon(wid, lvl):
    w = T.WEAPONS.get(wid)
    if not w:
        return ""
    rec = w[2].get(lvl) or w[2].get(1)
    if not rec:
        return ""
    kind = "近战" if w[1] == 0 else "远程"
    dps = rec.get("dmg", 0) / max(1.0, rec.get("cd", 30) / TICKS)
    bits = ["%s武器" % kind, "伤害 %s" % fmt_num(rec.get("dmg", 0)),
            "每秒 %s" % fmt_num(dps), "射程 %d" % int(rec.get("rmax", 0))]
    if rec.get("prc"):
        bits.append("贯通 %d" % rec["prc"])
    if rec.get("npj", 0) > 1:
        bits.append("%d 发" % rec["npj"])
    if rec.get("cc"):
        bits.append("暴击 %d%%" % int(rec["cc"] * 100))
    return "  ".join(bits)


def starting_gear(cid):
    char = T.CHARS[cid]
    gear = [("item", iid, 1) for iid in char[5] if iid in T.ITEMS]
    for key, count, effect in char[3]:
        if effect == "starting_item" and key in T.ITEMS:
            gear.append(("item", key, count))
        elif effect == "starting_weapon":
            wid, _, tier = key.rpartition("_")
            if wid in T.WEAPONS and tier.isdigit() and int(tier) in T.WEAPONS[wid][2]:
                gear.append(("fixed", wid, int(tier)))
    return gear


def start_weapon_display(wid, tier=None):
    name, kind, levels = T.WEAPONS[wid]
    if tier is None:
        tier = min(levels)
    weapon = levels[tier]
    weapon_type = "近战" if kind == 0 else "远程"
    stats = (
        fmt_num(weapon.get("dmg", 1)),
        "%s％  ·  ×%s" % (fmt_num(weapon.get("cc", 0) * 100), fmt_num(weapon.get("cdm", 2))),
        "%s 秒" % ("%.2f" % (weapon.get("cd", 30) / TICKS)).rstrip("0").rstrip("."),
        fmt_num(weapon.get("kb", 0)),
        ("%s–%s" % (fmt_num(weapon["rmin"]), fmt_num(weapon["rmax"]))
         if weapon.get("rmin") else fmt_num(weapon.get("rmax", 100))),
    )
    scaling = ["%s％ %s" % (fmt_num(ratio * 100), stat_text(stat)[0])
               for stat, ratio in weapon.get("sc", ())]
    effects = []
    if weapon.get("npj", 1) > 1:
        effects.append("每次 %d 发" % weapon["npj"])
    if weapon.get("prc"):
        effects.append("贯通 %d" % weapon["prc"])
    if weapon.get("bnc"):
        effects.append("反弹 %d" % weapon["bnc"])
    extra = list(weapon.get("detail", ()))
    if scaling:
        extra.append("伤害加成  " + " / ".join(scaling))
    if effects:
        extra.append("  ·  ".join(effects))
    return (name, weapon.get("ico", "iron_sword"), "%s  ·  %s  ·  %d 级" % (weapon_type, weapon["class_name"], tier),
            "\n".join(stats), "\n".join(extra))


def starting_gear_details(entry):
    source, gear_id, tier = entry
    if source == "item":
        item = T.ITEMS[gear_id]
        lines = ["§7角色配置道具  ×%d" % tier]
        lines.extend(describe_item(gear_id).split("，"))
        return item[0], item[7], "\n".join(lines)

    name, kind, levels = T.WEAPONS[gear_id]
    weapon = levels[tier]
    lines = [
        "§7角色配置武器  ·  %s  ·  %d 级" % ("近战" if kind == 0 else "远程", tier),
        "伤害 %s    攻击间隔 %s 秒" % (fmt_num(weapon.get("dmg", 0)),
                                    fmt_num(weapon.get("cd", 30) / TICKS)),
        "射程 %d    击退 %s" % (weapon.get("rmax", 0), fmt_num(weapon.get("kb", 0))),
        "暴击 %s%%    暴击倍率 ×%s" % (fmt_num(weapon.get("cc", 0) * 100),
                                     fmt_num(weapon.get("cdm", 2))),
    ]
    extra = []
    if weapon.get("npj", 1) > 1:
        extra.append("%d 发" % weapon["npj"])
    if weapon.get("prc"):
        extra.append("贯通 %d" % weapon["prc"])
    if weapon.get("bnc"):
        extra.append("反弹 %d" % weapon["bnc"])
    if extra:
        lines.append("    ".join(extra))
    lines.extend(weapon.get("detail", ()))
    return name, weapon.get("ico", "iron_sword"), "\n".join(lines)


def character_traits(cid, colored=False):
    if cid in roles.TRAITS:
        traits = roles.TRAITS[cid]
        if colored:
            return list(traits)
        return [line.replace("§a", "").replace("§c", "").replace("§f", "") for line in traits]
    char = T.CHARS[cid]
    traits = [describe_effect(key, value) for key, value in char[2]]
    traits.extend("%s收益 %s%s％" % (stat_text(k)[0], "+" if v >= 0 else "", fmt_num(v))
                  for k, v in char[9])
    traits.extend(describe_special(key, value, code) for key, value, code in char[3]
                  if code not in ("starting_item", "starting_weapon"))
    return [value for value in traits if value] or ["无属性修正"]


def upgrade_text(uid, lvl):
    u = T.UPGRADES.get(uid)
    if not u:
        return "", ""
    rec = u[1].get(lvl) or u[1].get(1)
    if not rec:
        return u[0], ""
    return u[0], "，".join(describe_effect(k, v) for k, v in rec[1])


class Stats(object):
    """effects(永久) + temp(本波) + gain(收益倍率)"""

    def __init__(self):
        self.add = {}
        self.rules = {}
        self.temp = {}
        self.gain = {}
        self.tags = set()

    def clear_temp(self):
        self.temp = {}

    def bump(self, key, value):
        if key not in attributes.TEXT:
            raise ValueError("Unknown player attribute: %s" % key)
        self.add[key] = self.add.get(key, 0.0) + value

    def add_rule(self, key, value):
        self.rules[key] = self.rules.get(key, 0.0) + value

    def get_raw(self, key):
        return self.add.get(key, 0.0)

    def gain_multiplier(self, key):
        return max(0.0, 1.0 + self.gain.get(key, 0.0) / 100.0)

    def get(self, key, bonus=0.0):
        if key not in attributes.TEXT:
            amount = DEFAULT_STATS.get(key, 0.0) + self.rules.get(key, 0.0) + self.temp.get(key, 0.0) + bonus
            return min(amount, strikes.ORBIT_SLOTS) if key == "weapon_slot" else amount
        base = self.add.get(key, 0.0) + self.temp.get(key, 0.0) + bonus
        return DEFAULT_STATS.get(key, 0.0) + base * self.gain_multiplier(key)

    def value(self, key):
        return self.get(key)


class Weapon(object):
    __slots__ = ("wid", "lvl", "cd", "shots", "ico", "name", "attack_at",
                 "attack_angle", "attack_distance", "family", "windup", "pending", "muzzle",
                 "kills", "distance_walked", "hitless_since", "jab_target")

    def __init__(self, wid, lvl):
        w = T.WEAPONS[wid]
        self.wid = wid
        self.lvl = min(4, max(1, lvl))
        self.cd = 0.0
        self.shots = 0
        self.kills = 0
        self.distance_walked = self.hitless_since = 0.0
        self.attack_at = -1.0
        self.attack_angle = 0.0
        self.attack_distance = 0.0
        self.family = strikes.family(wid)
        self.windup = 0.0
        self.pending = None
        self.jab_target = None
        self.muzzle = 0.0
        self.name = w[0]
        rec = w[2].get(self.lvl) or w[2].get(1)
        self.ico = rec.get("ico", "iron_sword")

    def rec(self):
        return T.WEAPONS[self.wid][2].get(self.lvl) or T.WEAPONS[self.wid][2][1]

    def cost(self):
        return self.rec().get("cost", 10)

    def can_upgrade(self):
        return self.wid in T.WEAPONS and (self.lvl < 4) and (self.lvl + 1 in T.WEAPONS[self.wid][2])


class Enemy(object):
    __slots__ = ("eid", "x", "y", "vx", "vy", "hp", "max_hp", "dmg", "speed",
                 "radius", "tier", "value", "kb_res", "armor", "ai", "kind", "boss",
                 "elite", "born_at", "cd", "flash", "state", "timer", "aim", "spawn_t",
                 "loot_chance", "item_chance", "neutral", "hit_cd", "vulnerable_until", "vulnerability", "marked_until", "slow_until", "slow_percent", "charm_until", "tooth_slow", "burn_left", "burn_timer", "burn_damage", "burn_sources")

    def __init__(self):
        self.born_at = 0.0
        self.marked_until = 0.0
        self.flash = 0.0
        self.tooth_slow = 0
        self.slow_until = self.slow_percent = self.charm_until = 0
        self.vulnerable_until = self.vulnerability = 0
        self.burn_sources = {}
        self.burn_left, self.burn_timer, self.burn_damage = 0, 0.0, 0.0
        self.cd = 0.0
        self.hit_cd = 0.0
        self.state = 0
        self.timer = 0.0
        self.aim = 0.0
        self.spawn_t = 0.0
        self.neutral = False
        self.vx = 0.0
        self.vy = 0.0


class Bullet(object):
    __slots__ = ("x", "y", "vx", "vy", "dmg", "life", "enemy", "radius",
                 "pierce", "bounce", "crit", "ico", "prd", "bnd", "weapon_id", "hit_targets",
                 "returning", "spent", "lifesteal", "knockback", "source_weapon", "construct", "pet_kind", "arrow_stat", "slow_area", "origin")

    def __init__(self):
        self.life = 1.0
        self.pierce = 0
        self.bounce = 0
        self.crit = False
        self.enemy = False
        self.hit_targets = None
        self.returning = self.spent = False
        self.weapon_id = None
        self.source_weapon = self.construct = self.pet_kind = self.arrow_stat = None
        self.slow_area = False
        self.origin = None
        self.radius = 8.0
        self.lifesteal = self.knockback = 0.0
        self.prd = 0.0
        self.bnd = 0.0


class Gold(object):
    __slots__ = ("x", "y", "vx", "vy", "value", "t", "taken", "kind")

    def __init__(self):
        self.vx = 0.0
        self.vy = 0.0
        self.value = 1
        self.t = 0.0
        self.taken = False
        self.kind = 0     # 0 gold, 1 fruit, 2 box


class FloatText(object):
    __slots__ = ("x", "y", "t", "text", "color")

    def __init__(self, x, y, text, color="§f"):
        self.x = x
        self.y = y
        self.t = 0.65
        self.text = text
        self.color = color


class Game(object):

    def __init__(self, seed=None):
        self.rng = random.Random(seed)
        self.challenges = progression.RunProgress()
        self.sound_events = set()
        self.state = "char"
        self.difficulty = 1
        self.wave = 0
        self.cleared_wave = 0
        self.time_left = 0.0
        self.elapsed = 0.0
        self.gold = 0
        self.kills = 0
        self.level = 0
        self.xp = 0.0
        self.next_xp = 16.0
        self.pending = 0
        self.total_waves = WAVE_COUNT
        self.endless = False
        self.char_id = None
        self.character_ids = ()
        self.starter_pool = []
        self.banned_upgrades = set()
        self.banned_items = set()
        self.wanted_tags = set()
        self.char_name = ""
        self.stats = Stats()
        self.role = {}
        self.equipment_stats = {}
        self.weapon_set_counts = {}
        self.equipment_events = {}
        self.next_wave_stats = {}
        self.hp_limit = None
        self.wave_start_hp = None
        self.equipment_timers = {}
        self.interval_gains = {}
        self.timed_stats = {}
        self.speed_limit = None
        self.item_hit_rules, self.item_links = {}, ()
        self.reroll_tier_bonus = 0
        self.scheduled_heal = []
        self.pets, self.decoys, self.pet_growth, self.doc_aura = [], [], {}, False
        self.fire_pools, self.sticky_hits = [], []
        self.dig_sites, self.fire_trail, self.slow_until = [], [], 0
        self.low_hp_activations = set()
        self.deflect = None
        self.structure_count = 0
        self.map_w, self.map_h = MAP_W, MAP_H
        self.stand_timer = self.pain_timer = self.garden_timer = 0.0
        self.shields = self.new_baits = 0
        self.tree_time = 10.0
        self.weapons = []
        self.items = []            # [(iid, shop_value)]
        self.upgrades_taken = []
        self.taken_items = {}
        self.taken_upgrades = set()
        self.enemies = []
        self.mines = []
        self.turrets = []
        self.bullets = []
        self.golds = []
        self.gardens = []
        self.texts = []
        self.impacts = deque(maxlen=6)
        self.px = MAP_W / 2.0
        self.py = MAP_H / 2.0
        self.hp = 10.0
        self.iframe = 0.0
        self.regen_progress = 0.0
        self.move_x = 0.0
        self.move_y = 0.0
        self.cam_x = 0.0
        self.cam_y = 0.0
        self.wave_groups = []
        self.group_t = 0.0
        self.spawn_queue = []
        self.spawn_t = 0.0
        self.shop = []             # [{"kind","id","lvl","price","locked","sold"}]
        self.reroll_count = 0
        self.free_rerolls_used = 0
        self.choices = []
        self.pending_levels = 0
        self.reason = ""
        self.win = False
        self.boss_wave = 20
        self.extra_looters = 0
        self.elite_plan = []
        self.run_time = 0.0
        self.notice = ""
        self.notice_t = 0.0
        self.harvest_timer = 0.0
        self.dead_boss = 0

    # ------------------------------------------------------------ helpers
    def say(self, text, seconds=2.0):
        self.notice = text
        self.notice_t = seconds

    def stat(self, key, additional=0):
        value = self.stats.get(key, self.equipment_stats.get(key, 0) + additional)
        conditional = 0
        for dest, amount, source, unit, permanent in tuple(self.role.get("linked", ())) + self.item_links:
            if dest != key:
                continue
            if source == "materials":
                base = self.gold
            elif source == "living_enemy":
                base = sum(not e.neutral for e in self.enemies)
            elif source == "burning_enemy":
                base = sum(e.burn_left > 0 for e in self.enemies)
            elif source == "free_weapon_slots":
                base = self.stats.get("weapon_slot") - len(self.weapons)
            elif source == "structure":
                base = self.structure_count
            elif source == "percent_player_missing_health":
                base = max(0, 100.0 * (1.0 - self.hp / self.max_hp))
            elif source == "item_bait":
                base = self.taken_items.get(source, 0)
            elif source in ("common_item", "legendary_item"):
                tier = 0 if source == "common_item" else 3
                base = sum(1 for iid in self.taken_items if T.ITEMS[iid][1] == tier)
            else:
                # Never feed two reciprocal conversions back into one another.
                bonus = self.equipment_stats.get(source, 0)
                if permanent:
                    bonus -= self.stats.temp.get(source, 0)
                base = self.stats.get(source, bonus)
            conditional += int(base * amount / float(unit))
        moving = bool(self.move_x or self.move_y)
        if self.state == "wave":
            condition = "temp_stats_while_moving" if moving else "temp_stats_while_not_moving"
            for dest, amount, _ in self.equipment_events.get(condition, ()):
                if dest == key:
                    conditional += amount
            for dest, amount in self.role.get(condition, ()):
                if dest == key:
                    conditional += amount
            for dest, amount in self.role.get("stats_below_half_health", ()):
                if dest == key and self.hp < self.max_hp * 0.5:
                    conditional += amount
        total = value + conditional * self.stats.gain_multiplier(key)
        if self.doc_aura and key in ("stat_hp_regeneration", "stat_lifesteal"):
            total *= 2
        return min(total, self.speed_limit) if key == "stat_speed" and self.speed_limit is not None else total

    def _role_event(self, event, temporary=False):
        pairs = list(self.role.get(event, ()))
        pairs.extend((k, v) for k, v, _ in self.equipment_events.get(event, ()))
        for key, amount in pairs:
            if temporary:
                self.stats.temp[key] = self.stats.temp.get(key, 0) + amount
            elif key in attributes.TEXT:
                self.stats.bump(key, amount)
            else:
                self.stats.add_rule(key, amount)

    def _update_loadout(self):
        modifiers = {}
        classes = {}
        events = {}
        sources = [T.ITEM_EVENTS.get(iid, {}) for iid, _ in self.items]
        self.item_links = tuple(record for source in sources for record in source.get("linked", ()))
        self.item_hit_rules = dict((name, tuple(record for source in sources for record in source.get(name, ())))
                                   for name in ("bonus_damage_against_targets_above_hp", "bonus_damage_against_targets_below_hp", "enemy_percent_damage_taken", "gold_on_crit_kill"))
        sources.extend(w.rec().get("events", {}) for w in self.weapons)
        for source in sources:
            for event, records in source.items():
                events.setdefault(event, []).extend(records)
        self.equipment_events = dict((event, tuple(records)) for event, records in events.items())
        for w in self.weapons:
            for group in roles.WEAPON_CLASSES.get(w.wid, ()):
                classes[group] = classes.get(group, 0) + 1
        shared = self.stats.get("all_weapons_count_for_sets")
        extra = int(self.stats.get("weapon_set_bonus"))
        self.weapon_set_counts = dict((group, (len(self.weapons) if shared else count) + extra)
                                      for group, count in classes.items())
        for group, count in self.weapon_set_counts.items():
            if count >= 2:
                for key, amount in roles.CLASS_BONUSES[group][min(count, 6) - 2]:
                    modifiers[key] = modifiers.get(key, 0) + amount
        totals = (("additional_weapon_effects", len(self.weapons)),
                  ("unique_weapon_effects", len(set(w.wid for w in self.weapons))),
                  ("tier_i_weapon_effects", sum(w.lvl == 1 for w in self.weapons)),
                  ("tier_iv_weapon_effects", sum(w.lvl == 4 for w in self.weapons)))
        for event, count in totals:
            pairs = list(self.role.get(event, ()))
            pairs.extend((key, amount) for key, amount, _ in self.equipment_events.get(event, ()))
            for key, amount in pairs:
                modifiers[key] = modifiers.get(key, 0) + count * amount
        self.equipment_stats = modifiers
        reflectors = [w.rec()["deflect"] for w in self.weapons if "deflect" in w.rec()]
        self.deflect = max(reflectors) if reflectors else None
        self.structure_count = sum(n for iid, n in self.taken_items.items()
                                   if (iid in ("item_pocket_factory", "item_wandering_bot") or
                                       any(effect.startswith("effect_turret") or effect in
                                           ("effect_landmines", "effect_garden", "effect_tyler")
                                           for effect in T.ITEM_EVENTS.get(iid, {}))))
        self.structure_count += sum(w.wid in ("weapon_wrench", "weapon_screwdriver", "weapon_pruner")
                                    for w in self.weapons)
        self.hp = min(self.hp, self.max_hp)
        self.challenges.sample(self)


    def capped(self, key, cap_key, default_cap):
        cap = self.stat(cap_key) if cap_key else 0.0
        if cap <= 0:
            cap = default_cap
        return min(self.stat(key), cap)

    @property
    def max_hp(self):
        value = self.stat("stat_max_hp")
        return max(1.0, min(value, self.hp_limit) if self.hp_limit is not None else value)

    @property
    def move_speed(self):
        return max(40.0, PLAYER_BASE_SPEED * (1.0 + self.stat("stat_speed") / 100.0))

    def armor(self):
        return self.stat("stat_armor")

    # ------------------------------------------------------------ lifecycle
    def character_list(self):
        out = []
        for cid in CHARACTER_ROSTER:
            c = T.CHARS[cid]
            out.append((cid, c[0], 1 if c[8] else 0, c[2], len(c[4])))
        return out

    def prepare_characters(self, characters):
        ids = tuple(characters) if isinstance(characters, (tuple, list)) else (characters,)
        if not 1 <= len(ids) <= MAX_FUSION or any(cid not in CHARACTER_ROSTER for cid in ids):
            return False
        rng, difficulty = self.rng, self.difficulty
        self.__init__()
        self.rng, self.difficulty = rng, difficulty
        self.character_ids = ids
        self.char_id = ids[0]
        self.char_name = T.CHARS[self.char_id][0]
        for cid in ids:
            c = T.CHARS[cid]
            self.banned_upgrades.update(roles.BANNED_UPGRADES.get(cid, ()))
            self.banned_items.update(c[6])
            self.wanted_tags.update(c[7])
            for wid in c[4]:
                if wid in T.WEAPONS and wid not in self.starter_pool:
                    self.starter_pool.append(wid)
            for event, records in roles.RULES[cid].items():
                if event == "start_tiers":
                    tiers = self.role.setdefault(event, {})
                    for wid, tier in records.items():
                        tiers[wid] = max(tiers.get(wid, 0), tier)
                elif event == "specialty":
                    self.role.setdefault("specialties", []).append(records)
                else:
                    self.role.setdefault(event, []).extend(records)
            for key, value, effect in c[3]:
                if effect == "equipment_rule":
                    if key in ("min_weapon_tier", "max_weapon_tier", "max_melee_weapons", "max_ranged_weapons",
                               "weapon_slot_upgrades", "dodge_cap"):
                        # These role rules specify a fixed tier or limit, not a bonus per copy.
                        self.stats.rules[key] = value
                    else:
                        self.stats.add_rule(key, value)
                elif effect in ("effect_max_weapons", "effect_no_weapons") and key == "weapon_slot":
                    self.stats.add_rule(key, value - DEFAULT_STATS[key])
            for key, value in c[2]:
                self.stats.bump(key, value)
            for key, value in c[9]:
                self.stats.gain[key] = self.stats.gain.get(key, 0.0) + value
        if "character_baby" in ids or "character_one_arm" in ids:
            self.stats.rules["weapon_slot"] = 1 - DEFAULT_STATS["weapon_slot"]
        if "character_bull" in ids:
            self.stats.rules["weapon_slot"] = -DEFAULT_STATS["weapon_slot"]
        if "character_one_arm" in ids or "character_bull" in ids:
            self.stats.rules["weapon_slot_upgrades"] = 0
        for kind, gear_id, tier_or_count in self.starting_gear():
            if kind == "item":
                for _ in range(tier_or_count):
                    self._add_item(gear_id)
            else:
                self._add_weapon(gear_id, tier_or_count)
        return True

    def starting_gear(self):
        return [entry for cid in self.character_ids for entry in starting_gear(cid)]

    def start_run(self, char_id, start_weapon=None):
        if self.prepare_characters(char_id):
            self.start_prepared_run(start_weapon)

    def start_prepared_run(self, start_weapon=None):
        self.start_weapon = start_weapon
        if start_weapon:
            selected = (start_weapon,) if not isinstance(start_weapon, (tuple, list)) else start_weapon
            for wid in selected[:self.start_choice_count()]:
                if wid in self.starter_pool:
                    self._add_weapon(wid, self.start_tier(wid))
        scale = max(VIEW_W / MAP_W, VIEW_H / MAP_H, 1 + self.stat("map_size") / 100.0)
        self.map_w = round(MAP_W * scale)
        self.map_h = round(MAP_H * scale)
        self.hp = self.max_hp
        self.state = "wave"
        self.wave = 0
        self.gold = 0
        self.kills = 0
        self.level = 0
        self.xp = 0.0
        self.next_xp = 16.0
        self.pending = 0
        self.pending_levels = 0
        self.elite_plan = self._build_elite_plan()
        self.next_xp = self._xp_threshold()
        self._apply_difficulty()
        self.next_wave()

    def _apply_difficulty(self):
        fx = T.DIFFS.get(self.difficulty, ("", {}))[1] if hasattr(T, "DIFFS") else {}
        self.danger = fx

    def _build_elite_plan(self):
        d = self.difficulty
        nb = 0 if d < 2 else (1 if d < 4 else 3)
        plan = []
        if nb <= 0 or not T.ELITES:
            return plan
        base = 10
        for i in range(nb):
            if i == 0:
                w = self.rng.randint(base + 1, base + 2)
            elif i == 1:
                w = self.rng.randint(base + 4, base + 5)
            else:
                w = self.rng.randint(base + 7, base + 8)
            plan.append((w, self.rng.choice(list(T.ELITES))))
        return plan

    def _boss_ids(self):
        if not T.BOSSES:
            return []
        nb = 2 if self.difficulty >= 5 else 1
        pool = list(T.BOSSES)
        self.rng.shuffle(pool)
        return pool[:nb]

    def start_tier(self, wid):
        return self.role.get("start_tiers", {}).get(wid, min(T.WEAPONS[wid][2]))

    def start_choice_count(self):
        return 1 + int(self.stat("extra_starting_weapon_choices"))

    def start_weapon_options(self, picked=()):
        if len(picked) >= min(self.weapon_slots_free(), self.start_choice_count()):
            return []
        return [wid for wid in self.starter_pool if self._weapon_allowed(wid, self.start_tier(wid), picked=picked)]

    # ------------------------------------------------------------ items / weapons
    def _weapon_allowed(self, wid, lvl, combine=False, picked=()):
        ranged = T.WEAPONS[wid][1]
        if self.stat("no_ranged_weapons" if ranged else "no_melee_weapons"):
            return False
        if lvl < 1 + self.stat("min_weapon_tier"):
            return False
        ceiling = self.stat("max_weapon_tier")
        if ceiling and lvl > ceiling + 1:
            return False
        if combine:
            return True
        if self.stat("no_duplicate_weapons") and (wid in picked or any(w.wid == wid for w in self.weapons)):
            return False
        limit = self.stat("max_ranged_weapons" if ranged else "max_melee_weapons")
        return not limit or (sum(T.WEAPONS[w.wid][1] == ranged for w in self.weapons)
                             + sum(T.WEAPONS[w][1] == ranged for w in picked)) < limit

    def _add_weapon(self, wid, lvl=1):
        if wid not in T.WEAPONS:
            return None
        if len(self.weapons) >= int(self.stat("weapon_slot")):
            return None
        levels = T.WEAPONS[wid][2]
        if lvl not in levels:
            lvl = min(levels)
        if not self._weapon_allowed(wid, lvl):
            return None
        w = Weapon(wid, lvl)
        self.weapons.append(w)
        self._weapon_bonuses(w, 1)
        self._update_loadout()
        return w

    def _weapon_bonuses(self, w, sign):
        for key, amount in w.rec().get("rules", ()):
            self.stats.add_rule(key, sign * amount)
        for key, amount in w.rec().get("bonuses", ()):
            self.stats.bump(key, sign * amount)

    def _can_add_item(self, iid, offered=0):
        item = T.ITEMS.get(iid)
        return item is not None and (item[6] <= 0 or
                                     self.taken_items.get(iid, 0) + offered < item[6])

    def _add_item(self, iid):
        if not self._can_add_item(iid):
            return False
        it = T.ITEMS[iid]
        if iid == "item_axolotl":
            equipment.swap_stats(self)
        if iid == "item_shackles":
            self.speed_limit = self.stat("stat_speed")
        if iid == "item_handcuffs":
            self.hp_limit = self.max_hp
        for k, v, effect in it[5]:
            if effect == "equipment_rule":
                self.stats.add_rule(k, v)
        for k, v in it[4]:
            self.stats.bump(k, v)
        for k, v in it[8]:
            self.stats.gain[k] = self.stats.gain.get(k, 0.0) + v
        for key, amount, _ in T.ITEM_EVENTS.get(iid, {}).get("stats_next_wave", ()):
            self.next_wave_stats[key] = self.next_wave_stats.get(key, 0) + amount
        for key, amount, code in it[5]:
            if key == "hp_start_next_wave":
                self.wave_start_hp = amount
        self.items.append((iid, it[2]))
        self.taken_items[iid] = self.taken_items.get(iid, 0) + 1
        if iid == "item_bait":
            self.new_baits += 1
        if iid == "item_lure":
            self.extra_looters += 2
        if it[3]:
            self.stats.tags.update(it[3])
        self._update_loadout()
        return True

    def weapon_slots_free(self):
        return int(self.stat("weapon_slot")) - len(self.weapons)

    def combine_candidate(self, wid, lvl, exclude=None):
        if self.stat("lock_current_weapons"):
            return None
        for w in self.weapons:
            if w is not exclude and w.wid == wid and w.lvl == lvl and w.can_upgrade() and self._weapon_allowed(wid, lvl + 1, True):
                return w
        return None

    def combine_weapons(self, wid, lvl):
        w = self.combine_candidate(wid, lvl)
        if not w:
            return False
        self._upgrade_weapon(w)
        return True

    def equipped_merge_partner(self, weapon):
        if self.state == "shop" and weapon in self.weapons:
            return self.combine_candidate(weapon.wid, weapon.lvl, exclude=weapon)
        return None

    def merge_equipped(self, weapon):
        partner = self.equipped_merge_partner(weapon)
        if partner is None:
            return False
        self._weapon_bonuses(partner, -1)
        self.weapons.remove(partner)
        self._upgrade_weapon(weapon)
        return True

    def _upgrade_weapon(self, w):
        self.sound_events.add("combine")
        self._weapon_bonuses(w, -1)
        w.lvl += 1
        self._weapon_bonuses(w, 1)
        self._update_loadout()
        rec = w.rec()
        w.ico = rec.get("ico", w.ico)
        self.say("武器升级：%s %d 级" % (w.name, w.lvl))

    # ------------------------------------------------------------ wave
    def can_enter_endless(self):
        return (self.state == "over" and self.win and not self.endless
                and self.wave == self.total_waves)

    def enter_endless(self):
        if not self.can_enter_endless():
            return False
        self.endless = True
        self.win = False
        self.reason = ""
        self.sound_events.add("select")
        self.open_levelup()
        return True

    def next_wave(self):
        if not self.endless and self.wave >= self.total_waves:
            self.finish(True)
            return
        self.wave += 1
        self.dead_boss = 0
        self.sound_events.add("wave")
        self.state = "wave"
        self.stats.clear_temp()
        self.stats.temp.update(self.next_wave_stats)
        self.next_wave_stats = {}
        self.equipment_timers.clear()
        self.interval_gains.clear()
        self.timed_stats.clear()
        self.scheduled_heal = []
        self.shields = int(self.stat("hit_protection"))
        self.pain_timer = self.stand_timer = self.garden_timer = 0.0
        # Cycle the last five encounter layouts. Enemy stats and rewards use the actual wave.
        template = self.wave
        if template > self.total_waves:
            template = self.total_waves - 4 + (self.wave - self.total_waves - 1) % 5
        wdef = T.WAVES[template - 1]
        self.time_left = float(wdef["dur"])
        self.elapsed = 0.0
        self.challenges.healed = 0.0
        self.group_t = 0.0
        self.spawn_queue = []
        self.spawn_t = 0.0
        self.enemies = []
        self.mines = []
        self.turrets = []
        self.bullets = []
        self.impacts.clear()
        self.enemies_target = float(wdef.get("max", 100))
        self.wave_groups = self._wave_groups(wdef, template)
        self.px = self.map_w / 2.0
        self.py = self.map_h / 2.0
        self.cam_x = (self.map_w - VIEW_W) / 2.0
        self.cam_y = (self.map_h - VIEW_H) / 2.0
        self.tree_time = 0 if self.stat("trees_start_wave") else 10.0
        for _ in range(self.new_baits):
            self._add_bait_group(2, 1, 3, 7, 8)
        self.new_baits = 0
        baits = self.taken_items.get("item_bait", 0)
        if self.stat("upgraded_baits") and baits:
            groups = max(1, baits // 10)
            size = 1 + baits // 15
            for i in range(groups):
                self._add_bait_group(max(15, 1 + i * 50 // groups), 999,
                                     self.rng.randint(6, 8), size, 2 * size)
        structures.deploy(self)
        pets.deploy(self)
        equipment.start_wave(self)
        if self.wave > 1:
            interest = self.stat("gain_pct_gold_start_wave")
            self.gold = max(0, self.gold + int(self.gold * interest / 100.0))
        self.iframe = 1.0
        self.regen_progress = 0.0
        for w in self.weapons:
            w.cd = self.rng.uniform(0.0, 0.5)
            w.kills = 0
            w.distance_walked = w.hitless_since = 0.0
            w.attack_at = -1.0
            w.pending = None
            w.jab_target = None
        self.hp = min(self.max_hp, self.hp)
        if self.wave > 1:
            self.hp = self.max_hp      # 波次间默认回满
        if self.wave_start_hp is not None:
            self.hp = max(1, min(self.hp, self.wave_start_hp))
            self.wave_start_hp = None
        elif self.stat("hp_start_wave"):
            self.hp = max(1, self.max_hp * (1.0 + self.stat("hp_start_wave") / 100.0))
        for _ in range(self.extra_looters):
            self.spawn_queue.append({"eid": "looter", "n": 1, "edge": True})
        self.extra_looters = 0
        if self.taken_items.get("item_lifeform_scanner"):
            future = [pair for pair in self.elite_plan if pair[0] >= self.wave and pair[1] is not None]
            if future:
                pair = min(future)
                self.elite_plan[self.elite_plan.index(pair)] = (pair[0], None)
                equipment.change_item(self, "item_lifeform_scanner", "item_used_lifeform_scanner")
        # 精英 / BOSS 排布
        for (wv, eid) in self.elite_plan:
            if wv == self.wave:
                if eid is None:
                    units = (("baby_alien", 4, 8, 1.0, 0.0),)
                    group = (1, 1, 9, 4, 0, 1, -1, True, True, False, False, False, True, False, False, False, 0, 99, 0, 9999, units)
                    self.wave_groups.append({"g": group, "done": False, "next": 0, "left": group[2]})
                else:
                    self.spawn_queue.append({"eid": eid, "n": 1, "elite": 1})
        if template == self.total_waves:
            for eid in self._boss_ids():
                self.spawn_queue.append({"eid": eid, "n": 1, "boss": 1})
        self.pending_levels = 0
        self.say("第 %d 波" % self.wave, 1.4)
        self._start_harvest_growth()

    def _start_harvest_growth(self):
        if self.wave <= 1:
            return
        h = self.stat("stat_harvesting")
        if h > 0:
            growth = self.stat("harvesting_growth") or 5.0
            self.stats.bump("stat_harvesting", math.ceil(h * growth / 100.0))

    def _eligible_group(self, g, template):
        (chance, timing, repeat, interval, reduce, min_interval, area, edge,
         together, vert, neutral, boss, horde, loot, p_elite, p_horde,
         minwave, maxwave, mindiff, maxdiff, units) = g
        if not (minwave <= template <= maxwave):
            return False
        if not (mindiff <= self.difficulty <= maxdiff):
            return False
        return True

    def _add_bait_group(self, timing, repeats, interval, low, high):
        units = (("lamprey", low, high, 1.0, 0.0),)
        group = (1.0, timing, repeats, interval, 0, 1, -1, False, False, False,
                 False, False, False, False, False, False, 0, 99, 0, 9999, units)
        self.wave_groups.append({"g": group, "done": False, "next": 0, "left": repeats})

    def _wave_groups(self, wdef, template):
        groups = []
        for g in itertools.chain(wdef["groups"], T.ALL_GROUPS):
            if not self._eligible_group(g, template):
                continue
            groups.append({"g": g, "elapsed": 0.0, "done": False,
                           "next": 0.0, "left": g[2]})
        return groups

    def _spawn_from_group(self, grp):
        g = grp["g"]
        (chance, timing, repeat, interval, reduce, min_interval, area, edge,
         together, vert, neutral, boss, horde, loot, p_elite, p_horde,
         minwave, maxwave, mindiff, maxdiff, units) = g
        if loot:
            chance *= 1 + self.stat("loot_alien_chance") / 100.0
        if chance < 1.0 and self.rng.random() > chance:
            return
        for (eid, mn, mx, u_chance, dist) in units:
            if eid not in T.ENEMIES:
                continue
            n = self.rng.randint(int(mn), int(mx))
            if neutral:
                n += int(self.stat("trees"))
            elif not loot:
                n = max(1.0, n * (1.0 + self.stat("number_of_enemies") / 100.0))
            total = n * u_chance
            count = int(math.floor(total))
            if self.rng.random() <= (total - count):
                count += 1
            for _ in range(max(0, count)):
                self.spawn_queue.append({"eid": eid, "n": 1, "edge": edge,
                                         "dist": dist, "neutral": neutral})

    def spawn_enemy(self, eid, edge=False, dist_extra=0.0, wave_scale=True):
        base = TREE_STATS if eid == "tree" else T.ENEMIES.get(eid)
        if not base or len(self.enemies) >= int(self.enemies_target):
            return None
        (name, hp0, hp_g, spd, spdr, dmg0, dmg_g, value, kbres, armor,
         armor_g, basedrop, itemdrop, elite, boss, ai, hp_show) = base
        e = Enemy()
        e.born_at = self.elapsed
        e.eid = eid
        e.elite = elite
        e.boss = boss
        w = max(1, self.wave)
        danger_hp = 1.0 + (self.danger.get("danger_enemy_health", 0) / 100.0)
        danger_dmg = 1.0 + (self.danger.get("danger_enemy_damage", 0) / 100.0)
        danger_spd = 1.0 + (self.danger.get("danger_enemy_speed", 0) / 100.0)
        ehp = (hp0 + hp_g * (w - 1)) * danger_hp
        ehp *= 1.0 + self.stat("enemy_health") / 100.0
        if boss:
            ehp *= 0.75 if w <= 12 else 1.0
        e.max_hp = max(1.0, round(ehp))
        e.hp = e.max_hp
        e.dmg = max(1.0, round((dmg0 + dmg_g * (w - 1)) * danger_dmg
                               * (1.0 + self.stat("enemy_damage") / 100.0)))
        if boss and w <= 12:
            e.dmg = max(1.0, e.dmg * 0.75)
        e.speed = (spd + self.rng.uniform(-spdr, spdr)) * danger_spd
        e.speed *= max(0, 1.0 + self.stat("enemy_speed") / 100.0)
        if e.eid == "looter":
            e.speed *= 1 + self.stat("loot_alien_speed") / 100.0
            if self.taken_items.get("item_whistle"):
                self.say("哨声！战利品生物出现了", 1.5)
        e.value = value
        e.kb_res = kbres
        e.armor = armor + armor_g * (w - 1)
        e.loot_chance = basedrop
        e.item_chance = itemdrop
        e.ai = ai
        e.boss = bool(boss)
        e.elite = bool(elite)
        e.kind = self._enemy_kind(e)
        e.neutral = eid in NEUTRAL
        e.radius = 30.0 if boss else (22.0 if elite else 16.0)
        e.cd = self.rng.uniform(0.2, 0.8)
        # 位置：离玩家足够远
        min_d = 300.0 + dist_extra
        for _ in range(24):
            if edge:
                side = self.rng.randint(0, 3)
                if side == 0:
                    x, y = self.rng.uniform(40, self.map_w - 40), 40.0
                elif side == 1:
                    x, y = self.rng.uniform(40, self.map_w - 40), self.map_h - 40.0
                elif side == 2:
                    x, y = 40.0, self.rng.uniform(40, self.map_h - 40)
                else:
                    x, y = self.map_w - 40.0, self.rng.uniform(40, self.map_h - 40)
            else:
                ang = self.rng.uniform(0, math.pi * 2)
                r = self.rng.uniform(min_d, min_d + 420)
                x = self.px + math.cos(ang) * r
                y = self.py + math.sin(ang) * r
                x = min(self.map_w - 30, max(30, x))
                y = min(self.map_h - 30, max(30, y))
            if (x - self.px) ** 2 + (y - self.py) ** 2 >= min_d * min_d:
                break
            min_d = max(25.0, min_d - 5.0)
        e.x, e.y = x, y
        e.spawn_t = 0.35
        self.enemies.append(e)
        return e

    # ------------------------------------------------------------ main step
    def step(self, dt):
        if self.state != "wave":
            if self.notice_t > 0:
                self.notice_t -= dt
            self._update_texts(dt)
            return
        dt = max(0.001, min(0.1, dt))
        self.run_time += dt
        self.elapsed += dt
        self.time_left -= dt
        self._move_player(dt)
        self._update_weapons(dt)
        if self.pets:
            pets.update(self, dt)
        if self.turrets or self.mines:
            structures.update(self, dt)
        starts = {}
        if any(not b.enemy for b in self.bullets):
            starts = {e: (e.x, e.y) for e in self.enemies}
        enemy_dt = dt * .25 if self.slow_until > self.elapsed else dt
        self._update_enemies(enemy_dt)
        self._update_bullets(dt, starts, enemy_dt)
        if self.hp <= 0:
            self.finish(False)
            return
        self._update_golds(dt)
        self._update_texts(dt)
        equipment.tick(self, dt)
        self._update_regen(dt)
        self._update_spawner(dt)
        self._update_camera()
        if self.iframe > 0:
            self.iframe -= dt
        if self.notice_t > 0:
            self.notice_t -= dt
        if self.hp <= 0:
            self.finish(False)
            return
        # A boss wave can also end when its last boss dies.
        if self.time_left <= 0 or (self.dead_boss
                                   and not any(e.boss for e in self.enemies)
                                   and not any(req.get("boss") for req in self.spawn_queue)):
            self.end_wave()

    def _move_player(self, dt):
        mx, my = self.move_x, self.move_y
        ln = math.sqrt(mx * mx + my * my)
        if ln < 0.01:
            return
        if ln > 1.0:
            mx, my = mx / ln, my / ln
        start_x, start_y = self.px, self.py
        spd = self.move_speed
        self.px += mx * spd * dt
        self.py += my * spd * dt
        self.px = max(20.0, min(self.map_w - 20.0, self.px))
        self.py = max(20.0, min(self.map_h - 20.0, self.py))
        for weapon in self.weapons:
            for key, value, rule in weapon.rec().get("events", {}).get("gain_stat_for_every_step_after_equip", ()):
                weapon.distance_walked += math.hypot(self.px - start_x, self.py - start_y)
                distance = rule["value2"] * 100.0
                while weapon.distance_walked >= distance:
                    weapon.distance_walked -= distance
                    self.stats.bump(key, value)

    def _update_regen(self, dt):
        reg = self.stat("stat_hp_regeneration")
        for _, bonus, rule in self.equipment_events.get("hp_regen_bonus", ()):
            if self.hp * 100 < self.max_hp * rule["value2"]:
                reg *= 1 + bonus
        torture = self.stat("torture")
        if torture and equipment.periodic(self, "torture", 1.0, dt):
            old_hp = self.hp
            self.hp = min(self.max_hp, self.hp + torture)
            self.challenges.healed += self.hp - old_hp
            self.challenges.peak("wave_heal", self.challenges.healed)
        if reg > 0:
            self.regen_progress += dt / hp_regen_interval(reg)
            while self.regen_progress >= 1.0 - 1e-9:
                self.regen_progress = max(0.0, self.regen_progress - 1.0)
                self._heal(1)
        else:
            self.regen_progress = 0.0
        if self.stat("lose_hp_per_second"):
            self.pain_timer += dt
            if self.pain_timer >= 1:
                self.pain_timer -= 1
                self.hp -= self.stat("lose_hp_per_second")
        streamers = self.character_ids.count("character_streamer")
        if streamers:
            self.stand_timer = 0 if self.move_x or self.move_y else self.stand_timer + dt
            if self.stand_timer >= 1.0:
                self.stand_timer -= 1.0
                self.gold += streamers * min(25, max(1, int(self.gold * 0.03)))

    def _heal(self, amount):
        if amount <= 0 or self.hp <= 0 or self.hp >= self.max_hp or self.stat("no_heal") or self.stat("torture"):
            return 0
        healed = min(self.max_hp - self.hp, amount)
        self.hp += healed
        if self.state == "wave":
            self.challenges.healed += healed
            self.challenges.peak("wave_heal", self.challenges.healed)
        for _, percent in self.role.get("dmg_when_heal", ()):
            self._random_stat_hit(10 + self.max_hp * percent / 100.0)
        return healed

    def _random_stat_hit(self, damage):
        targets = [e for e in self.enemies if not e.neutral and e.hp > 0]
        if targets:
            self.hit_enemy(self.rng.choice(targets), damage * (1 + self.stat("stat_percent_damage") / 100.0),
                           0, 1, 0, 0, silent=True)

    def _role_explosion(self, on_hit):
        self.sound_events.add("blast")
        damage = 30 + 3 * sum(self.stat(k) for k in ("stat_melee_damage", "stat_ranged_damage",
                                                      "stat_elemental_damage")) if on_hit else 10 + 5 * self.stat("stat_melee_damage")
        damage *= max(0, 1 + (self.stat("explosion_damage") + self.stat("stat_percent_damage")) / 100.0)
        radius = 100 * max(0, 1 + self.stat("explosion_size") / 100.0)
        self.impacts.append((self.px, self.py, self.elapsed, False, "rocket", radius))
        self.blast_hits(self.px, self.py, damage, radius)

    def blast_hits(self, x, y, damage, radius, skip=None, wid="", hit_trees=True, silent=True, direct_kills=0):
        kills = direct_kills
        for enemy in list(self.enemies):
            if enemy is skip or (enemy.neutral and not hit_trees) or enemy.hp <= 0:
                continue
            if math.hypot(enemy.x-x, enemy.y-y) <= radius + enemy.radius:
                self.hit_enemy(enemy, damage, 0, 1, 0, 0, wid, silent=silent)
                if not enemy.neutral and enemy.hp <= 0:
                    kills += 1
        self.challenges.peak("blast", kills)

    def _update_camera(self):
        vw, vh = VIEW_W, VIEW_H
        # Let the player move on screen before the camera starts following.
        self.cam_x = _follow_axis(self.cam_x, self.px, vw, self.map_w)
        self.cam_y = _follow_axis(self.cam_y, self.py, vh, self.map_h)

    # ------------------------------------------------------------ weapons
    def _weapon_params(self, w):
        rec = w.rec()
        specialties = {}
        for group, field, amount in self.role.get("specialties", ()):
            if group in roles.WEAPON_CLASSES.get(w.wid, ()):
                specialties[field] = specialties.get(field, 0) + amount
        sc = rec.get("sc") or ()
        arrow_stat = None
        dmg = float(rec.get("dmg", 1))
        bonus = sum(self.stat(key) * value / 100.0 for key, value, _ in self.equipment_events.get("weapon_scaling_stats", ()))
        for stat, ratio in sc:
            if stat == "stat_levels":
                bonus += self.level * ratio
            elif stat == "arrow_scaling":
                arrow_stat = equipment.choose_arrow(self)
                bonus += self.stat(arrow_stat) * ratio
            elif stat == "stat_evolution":
                bonus += abs(self.stat("stat_evolution")) * ratio
            else:
                bonus += self.stat(stat) * ratio
        events = rec.get("events", {})
        for _, threshold, rule in events.get("EFFECT_WEAPON_DOUBLE_DAMAGE_IF_STAT", ()):
            if self.stat(rule["stat_name"]) >= threshold:
                dmg *= 2
        for _, value, rule in events.get("effect_no_hit_boost", ()):
            bonus += int((self.elapsed - w.hitless_since) / rule["interval"]) * value
        local_ls = 0
        for dest, value, source, unit, _ in events.get("linked", ()):
            if source == "free_weapon_slots":
                bonus += value * self.weapon_slots_free() / float(unit)
            elif dest == "stat_lifesteal" and source == "percent_player_missing_health":
                local_ls += value * int(100 * max(0, 1.0 - self.hp / self.max_hp) / unit)
        for _, value, _ in events.get("EFFECT_WEAPON_STACK", ()):
            bonus += value * (sum(slot.wid == w.wid for slot in self.weapons) - 1)
        dmg = max(1.0, dmg + bonus + specialties.get("damage", 0))
        percent = self.stat("stat_percent_damage") + specialties.get("stat_percent_damage", 0)
        if w.wid in strikes.BLAST_RADIUS:
            percent += self.stat("explosion_damage")
        pct = 1.0 + percent / 100.0
        dmg = max(1.0, round(dmg * pct))
        crit = float(rec.get("cc", 0.0)) + min(
            self.stat("stat_crit_chance"),
            self.stat("crit_chance_cap") or 9999.0) / 100.0
        critd = float(rec.get("cdm", 2.0)) + (self.stat("stat_crit_damage") + self.stat("bonus_crit_damage")) / 100.0
        rmin = float(rec.get("rmin", 0.0))
        rmin = max(MIN_RANGE, rmin)
        rmax = float(rec.get("rmax", 100.0))
        if T.WEAPONS[w.wid][1] == 0:
            rmax += self.stat("stat_range") / 2.0
        else:
            rmax += self.stat("stat_range")
        rmax = max(rmin, rmax + specialties.get("max_range", 0))
        atk = (self.stat("stat_attack_speed") + specialties.get("attack_speed_mod", 0)) / 100.0
        cd = max(MIN_COOLDOWN, float(rec.get("cd", 30)))
        if atk < 0:
            cd = max(MIN_COOLDOWN, cd * (1.0 + abs(atk)))
        else:
            cd = max(MIN_COOLDOWN, cd / (1.0 + atk))
        for _, minimum, _ in self.equipment_events.get("minimum_weapon_cooldowns", ()):
            cd = max(cd, minimum)
        return {
            "arrow_stat": arrow_stat, "dmg": dmg, "crit": crit, "critd": critd, "rmin": rmin,
            "rmax": rmax, "cd": cd, "acc": max(0, float(rec.get("acc", 1.0)) + self.stat("accuracy") / 100.0),
            "kb": float(rec.get("kb", 0)) + self.stat("knockback"),
            "npj": int(rec.get("npj", 1)) + int(self.stat("projectiles")), "pspr": float(rec.get("pspr", 0.0)),
            "prc": int(rec.get("prc", 0)) + int(self.stat("piercing")),
            "prd": max(0.0, float(rec.get("prd", 0.0)) - self.stat("piercing_damage") / 100.0),
            "bnc": int(rec.get("bnc", 0)) + int(self.stat("bounce")),
            "bnd": float(rec.get("bnd", 0.0)),
            "psp": float(rec.get("psp", 3000.0)),
            "melee": T.WEAPONS[w.wid][1] == 0,
            "atktype": int(rec.get("atk", 0)),
            "ls": float(rec.get("ls", 0.0)) + (local_ls + self.stat("stat_lifesteal") + specialties.get("lifesteal", 0)) / 100.0,
            "heal": bool(rec.get("heal", False)),
        }

    def _weapon_origin(self, w):
        dx, dy, _ = strikes.weapon_mount(self.weapons.index(w), len(self.weapons))
        return self.px + dx, self.py + dy

    def _find_target(self, p, origin):
        best = None
        best_rank = None
        limit = p["rmax"] if p["melee"] else p["rmax"] + 50.0
        ox, oy = origin
        for e in self.enemies:
            if e.hp <= 0 or e.charm_until > self.elapsed:
                continue
            d = math.hypot(e.x - ox, e.y - oy) - e.radius
            if d > limit or (d < p["rmin"] and p["rmin"] > MIN_RANGE):
                continue
            rank = (e.neutral, d)
            if best_rank is not None and rank >= best_rank:
                continue
            best_rank, best = rank, e
        return best

    def _update_weapons(self, dt):
        if self.stats.rules.get("can_attack_while_moving", 1) == 0 and (self.move_x or self.move_y):
            for w in self.weapons:
                w.cd = max(0, w.cd - dt)
                w.pending = None
                w.jab_target = None
            return
        for w in tuple(self.weapons):
            if w not in self.weapons:
                continue
            w.cd -= dt
            if w.pending is not None:
                if self.elapsed < w.attack_at + w.windup:
                    continue
                self._melee_hit(w, w.pending, w.attack_angle)
                w.pending = None
                w.jab_target = None
                if w not in self.weapons:
                    continue
            if w.cd > 0:
                continue
            p = self._weapon_params(w)
            target = self._find_target(p, self._weapon_origin(w))
            if target is None:
                w.cd = 0.05
                continue
            self._fire(w, p, target)
            cd = p["cd"]
            reload = w.rec().get("reload")
            if reload and w.shots % reload[0] == 0:
                cd *= reload[1] / w.rec()["cd"]
            w.cd = cd / TICKS

    def _fire(self, w, p, target, origin=None):
        ox, oy = origin if origin is not None else self._weapon_origin(w)
        dx, dy = target.x - ox, target.y - oy
        ang = math.atan2(dy, dx)
        w.attack_at = self.elapsed
        w.attack_angle = ang
        w.attack_distance = math.hypot(dx, dy)
        w.shots += 1
        if w.rec().get("alternate"):
            w.family = "thrust" if w.shots % 2 else "sweep"
        local = w.rec().get("events", {})
        if "reload_turrets_on_shoot" in local:
            for turret in self.turrets:
                kind = turret.spec["type"]
                if kind.startswith("turret") and kind != "turret_healing":
                    turret.cooldown = 0
        for _, interval, _ in local.get("modify_every_x_projectile", ()):
            if w.wid == "weapon_javelin" and w.shots % interval == 0:
                p["crit"] += 1
        if self.taken_items.get("item_seashell") and w.shots % 5 == 0:
            p["npj"] += 3 * self.taken_items["item_seashell"]
        if p["melee"]:
            if w.family == "jab":
                w.jab_target = target
            w.windup = min(strikes.MELEE_TIMING[w.family][0], 0.36 * p["cd"] / TICKS)
            w.attack_distance = min(w.attack_distance, p["rmax"])
            w.pending = p
            return
        self.sound_events.add(w.family)
        n = max(1, p["npj"])
        reach = p["rmax"] + 60.0
        barrel = 16.0 if origin is None else 48.0
        w.muzzle = min(barrel, max(0.0, w.attack_distance - target.radius - 10.0))
        muzzle_x = ox + math.cos(ang) * w.muzzle
        muzzle_y = oy + math.sin(ang) * w.muzzle
        spread = max(0.0, p["pspr"])
        for i in range(n):
            if w.family == "scatter" and n > 1:
                # One pellet per sector, so a close-range fan cannot bunch to one side.
                a = ang + spread * ((2.0 * i + 1 + self.rng.uniform(-0.35, 0.35)) / n - 1)
            else:
                a = ang + self.rng.uniform(-spread, spread)
            a += self.rng.uniform(-1.0 + p["acc"], 1.0 - p["acc"]) if p["acc"] < 1.0 else 0.0
            crit = p["crit"] > 0 and self.rng.random() <= p["crit"]
            dmg = p["dmg"] * (p["critd"] if crit else 1.0)
            b = Bullet()
            b.x, b.y = muzzle_x, muzzle_y
            b.vx = math.cos(a) * p["psp"]
            b.vy = math.sin(a) * p["psp"]
            b.dmg = max(1.0, round(dmg))
            b.life = (reach - w.muzzle) / max(1.0, p["psp"])
            b.lifesteal, b.knockback = p["ls"], p["kb"]
            b.source_weapon, b.arrow_stat = w, p.get("arrow_stat")
            b.slow_area = "effect_slow_in_zone" in local
            b.pierce = p["prc"] + (int(self.stat("pierce_on_crit")) if crit else 0)
            if b.arrow_stat == "stat_ranged_damage":
                b.pierce += local["EFFECT_CARBON_BOW_RANGED"][0][1]
            b.bounce = p["bnc"]
            if crit:
                b.pierce += sum(value for _, value, _ in local.get("pierce_on_crit", ()))
                b.bounce += sum(value for _, value, _ in local.get("bounce_on_crit", ()))
            b.prd = p["prd"]
            b.bnd = p["bnd"]
            b.crit = crit
            b.radius = 9.0
            b.ico = "spectral_arrow" if crit else "arrow"
            b.weapon_id = w.wid
            b.enemy = False
            self.bullets.append(b)
        if p["heal"]:
            self._heal(p["dmg"] * 0.5)

    def _melee_hit(self, w, p, ang, origin=None):
        self.sound_events.add(w.family)
        ox, oy = origin if origin is not None else self._weapon_origin(w)
        ux, uy = math.cos(ang), math.sin(ang)
        reach = p["rmax"]
        candidates = []
        for e in self.enemies:
            if e.hp <= 0 or e.charm_until > self.elapsed:
                continue
            dx, dy = e.x - ox, e.y - oy
            distance = math.hypot(dx, dy)
            if w.family != "slam" and distance > reach + e.radius:
                continue
            along, side = dx * ux + dy * uy, dx * -uy + dy * ux
            if w.family == "slam":
                if math.hypot(along - w.attack_distance, side) > strikes.SLAM_RADIUS + e.radius:
                    continue
            elif w.family == "sweep":
                if along < -0.12 * distance - e.radius:
                    continue
            else:
                width = 22.0 if w.family == "jab" else 12.0
                if along < -e.radius or abs(side) > width + e.radius:
                    continue
            # Overlapping enemies can both be inside the punch. Resolve against the
            # assigned target if it is still inside the actual strike; otherwise the
            # nearest body in the strike can take the hit.
            if w.family == "jab" and e is w.jab_target:
                candidates = [(distance, e)]
                break
            candidates.append((distance, e))
        if w.family in ("jab", "thrust"):
            candidates.sort(key=lambda pair: pair[0])
            candidates = candidates[:1 if w.family == "jab" else 2]
        for _, e in candidates:
            self.hit_enemy(e, p["dmg"], p["crit"], p["critd"], p["ls"],
                           p["kb"], w.wid, weapon=w)
            if origin is None and w not in self.weapons:
                break

    def hit_enemy(self, e, dmg, crit_chance, critd, ls, kb, wid="", silent=False, weapon=None, arrow_stat=None):
        local = weapon.rec().get("events", {}) if weapon else {}
        if weapon and weapon.family == "sweep" and "crit_on_whip_tip" in local:
            if math.hypot(e.x-self.px, e.y-self.py) >= self._weapon_params(weapon)["rmax"] - local["crit_on_whip_tip"][0][1]:
                crit_chance = 1
        if e.burn_left and "crit_on_hitting_burning_target" in local:
            crit_chance = 1
        if e not in self.enemies:
            return
        crit = crit_chance > 0 and self.rng.random() <= crit_chance
        val = equipment.damage_bonus(self, e, weapon, crit, dmg * (critd if crit else 1.0))
        if e.vulnerable_until > self.elapsed:
            val *= 1 + e.vulnerability / 100.0
        if e.boss or e.elite:
            val *= max(0, 1.0 + self.stat("damage_against_bosses") / 100.0)
        val = max(1.0, round(val))
        if e.armor:
            val = max(1.0, val - e.armor)
        if any(self.rng.random() * 100 < chance for _, chance, _ in local.get("EFFECT_ONE_SHOT_ON_HIT_EFFECT", ())):
            val = max(e.hp, val)
        if e.neutral and self.stat("one_shot_trees"):
            val = e.hp
        e.hp -= val
        if wid and not silent and (wid in ("weapon_torch", "weapon_flamethrower", "weapon_wand")
                                   or (self.taken_items.get("item_scared_sausage", 0)
                                       and self.rng.random() < 0.25 * self.taken_items["item_scared_sausage"])):
            equipment.ignite(self, e, weapon or wid, 3, 1 + self.stat("stat_elemental_damage"))
        if weapon and "burn" in weapon.rec() and (wid != "weapon_carbon_bow" or arrow_stat == "stat_elemental_damage"):
            ticks, base, ratio = weapon.rec()["burn"]
            equipment.ignite(self, e, weapon, ticks, base + ratio * self.stat("stat_elemental_damage"))
        if weapon:
            equipment.hit_effects(self, e, weapon, val, arrow_stat)
        for _, value, rule in tuple(local.get("enemy_percent_damage_taken", ())) + self.item_hit_rules.get("enemy_percent_damage_taken", ()):
            if self.rng.random() * 100 < rule.get("chance", 100):
                old = e.vulnerability if e.vulnerable_until > self.elapsed else 0
                e.vulnerability = min(value * rule.get("max_stacks", 1), old + value)
                e.vulnerable_until = self.elapsed + rule.get("duration_secs", 1)
        for _, value, rule in self.equipment_events.get("remove_speed", ()):
            if not silent:
                e.tooth_slow = min(rule["value2"], e.tooth_slow + value)
        for _, value, rule in local.get("timed_slow_on_hit", ()):
            e.slow_until, e.slow_percent = self.elapsed + rule["duration"], value
        for _, value, rule in local.get("slow_area_on_hit", ()):
            for nearby in self.enemies:
                if math.hypot(nearby.x-e.x, nearby.y-e.y) <= 150:
                    nearby.slow_until, nearby.slow_percent = self.elapsed + rule["duration"], value
        for _, chance, rule in local.get("charm_on_hit", ()):
            if not (e.boss or e.elite or e.neutral) and 0 < e.hp < e.max_hp * rule["value2"] / 100.0 and self.rng.random() * 100 < chance:
                e.charm_until = self.elapsed + 8
        for _, value, rule in local.get("break_on_hit", ()):
            if self.rng.random() * 100 < value and weapon in self.weapons:
                self._weapon_bonuses(weapon, -1)
                self.weapons.remove(weapon)
                self._update_loadout()
                self.spawn_gold(int(rule["value2"]), e.x, e.y)
        e.flash = 0.12
        if not silent:
            self.sound_events.add("tree" if e.neutral else "critical" if crit else "hit")
            self.impacts.append((e.x, e.y, self.elapsed, crit, strikes.family(wid),
                                 strikes.BLAST_RADIUS.get(wid, 0.0) * max(0, 1 + self.stat("explosion_size") / 100.0)))
        if ls > 0 and self.rng.random() <= ls:
            self._heal(1.0)
        if kb and not e.neutral:
            d = math.hypot(e.x - self.px, e.y - self.py) or 1.0
            push = kb * 6.0 * (1.0 - min(1.0, e.kb_res))
            e.x += (e.x - self.px) / d * push
            e.y += (e.y - self.py) / d * push
            e.x = min(self.map_w - 20, max(20, e.x))
            e.y = min(self.map_h - 20, max(20, e.y))
        if not silent:
            col = "§c" if crit else "§f"
            self.texts.append(FloatText(e.x, e.y - e.radius - 6,
                                        ("%d!" % int(val)) if crit else "%d" % int(val), col))
        if e.hp <= 0:
            for _, chance, _ in local.get("EFFECT_CRATE_DIG_CHANCE", ()):
                if self.rng.random() * 10000 < chance:
                    self.spawn_consumable(e.x, e.y, 2)
            spreads = int(self.stat("burning_spread")) if e.burn_damage else 0
            if spreads:
                neighbors = [other for other in self.enemies if other is not e and not other.neutral
                             and math.hypot(e.x-other.x, e.y-other.y) <= 200]
                neighbors.sort(key=lambda other: (e.x-other.x)**2 + (e.y-other.y)**2)
                for other in neighbors[:max(0, spreads)]:
                    equipment.ignite(self, other, weapon or wid, 3, e.burn_damage)
            if not e.neutral and crit:
                if self.rng.random() * 100 < self.stat("heal_on_crit_kill"):
                    self._heal(1)
                gold_chance = sum(v for _, v, _ in self.item_hit_rules.get("gold_on_crit_kill", ()))
                gold_chance += sum(v for _, v, _ in local.get("gold_on_crit_kill", ()))
                if gold_chance and self.rng.random() * 100 < gold_chance:
                    self.gold += 1
            if weapon and not e.neutral:
                weapon.kills += 1
                for _, interval, _ in local.get("spawn_structure_every_killed_enemies", ()):
                    if weapon.kills % interval == 0:
                        spec = structures.STRUCTURES["%s_%d" % (weapon.wid, weapon.lvl)]
                        self.turrets.append(structures.Structure(e.x, e.y, spec, .05))
                for _, interval, rule in local.get("effect_gain_stat_every_killed_enemies", ()):
                    if weapon.kills % interval == 0:
                        self.stats.bump(rule["stat"], rule["stat_nb"])
            self.kill_enemy(e, True)

    # ------------------------------------------------------------ enemies
    def _enemy_kind(self, e):
        ai = (e.ai or "").lower()
        if e.boss:
            return "boss"
        if ai.startswith("shooting") or any(k in ai for k in RANGED_AI):
            return "ranged"
        if ai.startswith("charging") or any(k in ai for k in CHARGE_AI):
            return "charge"
        if ai.startswith("spawning") or any(k in ai for k in SPAWN_AI):
            return "spawn"
        if ai == "healer":
            return "healer"
        if ai == "looter":
            return "looter"
        if e.eid in ("slasher_egg", "infected_slasher_egg", "tree"):
            return "static"
        return "chase"

    def _update_enemies(self, dt):
        for e in list(self.enemies):
            if e.hp <= 0:
                continue
            if e.spawn_t > 0:
                e.spawn_t -= dt
                continue
            if e.charm_until > self.elapsed:
                target = self._nearest_enemy(e.x, e.y, e)
                if target:
                    dx, dy = target.x - e.x, target.y - e.y
                    dist = math.hypot(dx, dy)
                    self._move_toward(e, dx, dy, dist, dt)
                    if dist < target.radius + e.radius and e.hit_cd <= 0:
                        self.hit_enemy(target, e.dmg, 0, 1, 0, 0)
                        e.hit_cd = 1.0
                e.hit_cd -= dt
                continue
            if e.burn_left:
                e.burn_timer += dt * max(0, 1 + self.stat("burning_cooldown_reduction") / 100.0)
                if e.burn_timer >= 1.0:
                    e.burn_timer -= 1.0
                    e.burn_left -= 1
                    damage = e.burn_damage
                    for _, percent, rule in self.equipment_events.get("burning_enemy_hp_percent_damage", ()):
                        damage += e.hp * (rule["value2"] if e.boss or e.elite else percent) / 100.0
                    self.hit_enemy(e, damage, 0, 1, 0, 0)
                    if e.hp <= 0:
                        continue
                    if e.burn_sources:
                        e.burn_sources = dict((key, (n-1, amount)) for key, (n, amount) in e.burn_sources.items() if n > 1)
                        e.burn_damage = sum(amount for _, amount in e.burn_sources.values())
                    if not e.burn_left:
                        e.burn_damage = e.burn_timer = 0.0
            if e.neutral:
                e.flash = max(0.0, e.flash - dt)
                continue
            kind = e.kind
            decoy = pets.decoy(self, e.x, e.y) if self.decoys else None
            dx = (decoy.x if decoy else self.px) - e.x
            dy = (decoy.y if decoy else self.py) - e.y
            d = math.hypot(dx, dy) or 1.0
            if kind == "chase":
                self._move_toward(e, dx, dy, d, dt, 1.0)
                self._touch_damage(e, d, dt)
            elif kind == "ranged":
                want = 240.0
                if d > want + 40:
                    self._move_toward(e, dx, dy, d, dt, 0.85)
                elif d < want - 60:
                    self._move_toward(e, -dx, -dy, d, dt, 0.6)
                e.cd -= dt
                if e.cd <= 0 and d < 520:
                    e.cd = 2.2 + self.rng.random() * 0.8
                    self._enemy_shoot(e, 1, 320.0)
            elif kind == "charge":
                if e.state == 0:
                    self._move_toward(e, dx, dy, d, dt, 0.7)
                    e.cd -= dt
                    if e.cd <= 0 and d < 420:
                        e.cd = 2.6
                        e.state = 1
                        e.timer = 0.55
                        e.aim = math.atan2(dy, dx)
                elif e.state == 1:
                    e.timer -= dt
                    if e.timer <= 0:
                        e.state = 2
                        e.timer = 0.42
                else:
                    e.timer -= dt
                    sp = e.speed * 3.4
                    e.x += math.cos(e.aim) * sp * dt
                    e.y += math.sin(e.aim) * sp * dt
                    if e.timer <= 0:
                        e.state = 0
                    self._touch_damage(e, d, dt)
            elif kind == "spawn":
                self._move_toward(e, dx, dy, d, dt, 0.35)
                e.cd -= dt
                if e.cd <= 0:
                    e.cd = 7.0
                    if len(self.enemies) < int(self.enemies_target):
                        sub = self.spawn_enemy("baby_alien", dist_extra=0.0)
                        if sub:
                            sub.x = e.x + self.rng.uniform(-20, 20)
                            sub.y = e.y + self.rng.uniform(-20, 20)
                self._touch_damage(e, d, dt)
            elif kind == "healer":
                if d > 380:
                    self._move_toward(e, dx, dy, d, dt, 0.8)
                for o in self.enemies:
                    if o is e or o.neutral or o.hp >= o.max_hp:
                        continue
                    if abs(o.x - e.x) < 220 and abs(o.y - e.y) < 220:
                        o.hp = min(o.max_hp, o.hp + o.max_hp * 0.04 * dt)
                self._touch_damage(e, d, dt)
            elif kind == "looter":
                if d < 320:
                    self._move_toward(e, -dx, -dy, d, dt, 0.9)
                else:
                    e.x += self.rng.uniform(-20, 20) * dt
                    e.y += self.rng.uniform(-20, 20) * dt
            elif kind == "boss":
                want = 300.0
                if d > want:
                    self._move_toward(e, dx, dy, d, dt, 0.55)
                e.cd -= dt
                if e.cd <= 0:
                    e.cd = 2.4
                    self._enemy_shoot(e, 5, 260.0, spread=0.5)
                self._touch_damage(e, d, dt)
            else:      # static
                self._touch_damage(e, d, dt)
            e.flash = max(0.0, e.flash - dt)
        # Only mobile actors push each other apart. Trees stay at their spawn point.
        # A cell spans at least two boss radii. Only occupants of adjoining
        # cells can touch. Process each pair once, in simulation order.
        cells = {}
        for a in self.enemies:
            if a.neutral:
                continue
            cx, cy = int(a.x // 64), int(a.y // 64)
            for nx in (cx - 1, cx, cx + 1):
                for ny in (cy - 1, cy, cy + 1):
                    for b in cells.get((nx, ny), ()):
                        dx, dy = b.x - a.x, b.y - a.y
                        dd = dx * dx + dy * dy
                        rad = a.radius + b.radius
                        if dd >= rad * rad:
                            continue
                        if dd < 1e-8:
                            push_x, push_y = rad * 0.35, 0.0
                        else:
                            factor = (rad / math.sqrt(dd) - 1.0) * 0.35
                            push_x, push_y = dx * factor, dy * factor
                        a.x -= push_x
                        a.y -= push_y
                        b.x += push_x
                        b.y += push_y
            cells.setdefault((int(a.x // 64), int(a.y // 64)), []).append(a)

    def _move_toward(self, e, dx, dy, d, dt, mult=1.0):
        if d < 1:
            return
        # 转向有惯性：kiting 才能成立（原版敌人也不是瞬间折向）
        tx, ty = dx / d, dy / d
        cx, cy = e.vx, e.vy
        if cx == 0.0 and cy == 0.0:
            cx, cy = tx, ty
        turn = 5.0 * dt
        nx = cx + (tx - cx) * min(1.0, turn)
        ny = cy + (ty - cy) * min(1.0, turn)
        n = math.hypot(nx, ny) or 1.0
        e.vx, e.vy = nx / n, ny / n
        sp = e.speed * mult * (1 - e.tooth_slow / 100.0) * (1 - e.slow_percent / 100.0 if e.slow_until > self.elapsed else 1)
        e.x += e.vx * sp * dt
        e.y += e.vy * sp * dt
        e.x = min(self.map_w - 16, max(16, e.x))
        e.y = min(self.map_h - 16, max(16, e.y))

    def _touch_damage(self, e, d, dt):
        if d > e.radius + PLAYER_RADIUS:
            return
        e.hit_cd -= dt
        if e.hit_cd > 0:
            return
        e.hit_cd = max(0.35, 30.0 / TICKS)
        decoy = pets.decoy(self, e.x, e.y) if self.decoys else None
        if decoy and math.hypot(decoy.x-e.x, decoy.y-e.y) <= e.radius + PLAYER_RADIUS:
            decoy.hp -= e.dmg
        elif math.hypot(self.px-e.x, self.py-e.y) <= e.radius + PLAYER_RADIUS:
            self.damage_player(e.dmg)

    def _enemy_shoot(self, e, n, speed, spread=0.25):
        decoy = pets.decoy(self, e.x, e.y) if self.decoys else None
        base = math.atan2((decoy.y if decoy else self.py) - e.y, (decoy.x if decoy else self.px) - e.x)
        for i in range(n):
            a = base + self.rng.uniform(-spread, spread) if spread else base
            if n > 1:
                a = base + (i - (n - 1) / 2.0) * 0.22
            b = Bullet()
            b.x, b.y = e.x, e.y
            b.vx = math.cos(a) * speed
            b.vy = math.sin(a) * speed
            b.dmg = e.dmg
            b.life = 3.0
            b.enemy = True
            b.radius = 9.0
            b.ico = "fire_charge"
            self.bullets.append(b)

    # ------------------------------------------------------------ player damage
    def damage_player(self, dmg, dodgeable=True):
        if self.state != "wave" or self.iframe > 0:
            return
        if dodgeable:
            dodge = min(self.stat("stat_dodge"),
                        self.stat("dodge_cap") or 60.0) / 100.0
            if dodge > 0 and self.rng.random() < dodge:
                self.texts.append(FloatText(self.px, self.py - 30, "闪避", "§b"))
                for _, heal, rule in self.equipment_events.get("heal_on_dodge", ()):
                    if self.rng.random() * 100 < rule["chance"]:
                        self._heal(heal)
                equipment.chance_damage(self, "dmg_on_dodge")
                self.iframe = 0.25
                return
        if self.shields > 0:
            self.sound_events.add("shield")
            self.shields -= 1
            self.iframe = 0.25
            return
        val = dmg * armor_coef(self.armor())
        val = max(1.0, round(val))
        if val >= self.hp and self.stat("damage_taken_on_materials") and self.gold:
            self.gold = max(0, self.gold - max(1, int(math.ceil(val - self.hp))))
            self.hp = 1 if self.gold > 0 else 0
        else:
            self.hp -= val
        self.sound_events.add("hurt")
        equipment.hurt(self)
        if self.role.get("DIE_IN_ONE_HIT"):
            self.hp = 0
        for weapon in self.weapons:
            weapon.hitless_since = self.elapsed
        self._role_event("temp_stats_on_hit", True)
        for key, value in self.interval_gains.items():
            equipment.temporary(self, key, -value)
        self.interval_gains.clear()
        equipment.timed_stats(self, "decaying_stats_on_hit")
        if self.hp > 0:
            for _ in range(int(self.stat("explode_on_hit"))):
                self._role_explosion(True)
        self.texts.append(FloatText(self.px, self.py - 30, "-%d" % int(val), "§c"))
        pct = val / max(1.0, self.max_hp)
        self.iframe = min(0.4, max(0.2, pct * 0.4 / 0.15))

    # ------------------------------------------------------------ bullets
    def _first_projectile_hit(self, bullet, starts, dt, elapsed, travel):
        # In relative coordinates the enemy is a stationary circle. Solve for
        # the earliest contact in seconds, including overlap at the muzzle.
        target = None
        first = travel
        for e in self.enemies:
            if bullet.hit_targets and e in bullet.hit_targets:
                continue
            start = starts.get(e)
            if start is None:
                ex, ey, evx, evy = e.x, e.y, 0.0, 0.0
            else:
                evx, evy = (e.x - start[0]) / dt, (e.y - start[1]) / dt
                ex, ey = start[0] + evx * elapsed, start[1] + evy * elapsed
            dx, dy = bullet.x - ex, bullet.y - ey
            vx, vy = bullet.vx - evx, bullet.vy - evy
            radius = e.radius + bullet.radius
            if abs(dx) > radius + abs(vx) * first or abs(dy) > radius + abs(vy) * first:
                continue
            gap = dx * dx + dy * dy - radius * radius
            contact = 0.0
            if gap > 0:
                approach = -(dx * vx + dy * vy)
                if approach <= 0:
                    continue
                disc = approach * approach - (vx * vx + vy * vy) * gap
                if disc < 0:
                    continue
                contact = gap / (approach + math.sqrt(disc))
            if contact <= first and (target is None or contact < first):
                target, first = e, contact
        return target, first

    def _advance_player_bullet(self, b, dt, starts):
        elapsed = 0.0
        boomerang = b.weapon_id == "weapon_boomerang"
        while elapsed < dt and b.life > 0:
            travel = min(dt - elapsed, b.life)
            catch_time = float("inf")
            if b.returning:
                dx, dy = self.px - b.x, self.py - b.y
                distance = math.hypot(dx, dy)
                if distance <= PLAYER_RADIUS:
                    return False
                speed = math.hypot(b.vx, b.vy)
                b.vx, b.vy = speed * dx / distance, speed * dy / distance
                catch_time = (distance - PLAYER_RADIUS) / speed
                travel = min(travel, catch_time)
            # Check the last partial segment before range expiry or map exit.
            edge = float("inf")
            if b.vx:
                edge = ((self.map_w if b.vx > 0 else 0) - b.x) / b.vx
            if b.vy:
                edge = min(edge, ((self.map_h if b.vy > 0 else 0) - b.y) / b.vy)
            travel = max(0.0, min(travel, edge))
            hit, used = (None, travel) if b.spent else self._first_projectile_hit(b, starts, dt, elapsed, travel)
            ox, oy = b.x, b.y
            b.x += b.vx * used
            b.y += b.vy * used
            if b.slow_area:
                dx, dy = b.x-ox, b.y-oy
                length = dx*dx + dy*dy
                for enemy in self.enemies:
                    part = min(1, max(0, ((enemy.x-ox)*dx + (enemy.y-oy)*dy)/length)) if length else 0
                    if math.hypot(enemy.x-ox-dx*part, enemy.y-oy-dy*part) < enemy.radius + 45:
                        enemy.slow_percent, enemy.slow_until = 50, self.elapsed + .2
            b.life -= used
            elapsed += used
            if hit is None:
                if used < min(edge, catch_time) and b.life > 0:
                    return True
                if boomerang and not b.returning:
                    b.returning, b.spent = True, False
                    b.hit_targets = None
                    b.life = 0.8 + math.hypot(self.px - b.x, self.py - b.y) / math.hypot(b.vx, b.vy)
                    continue
                return False
            if b.weapon_id == "weapon_sticky_grenade" and b.source_weapon:
                radius = 60 * (1.1, 1.2, 1.35, 1.5)[b.source_weapon.lvl-1]
                self.sticky_hits.append((self.elapsed + .4, hit, b, radius))
                return False
            self.hit_enemy(hit, b.dmg, 1.0 if b.crit else 0.0, 1.0, b.lifesteal, b.knockback, b.weapon_id, weapon=b.source_weapon, arrow_stat=b.arrow_stat)
            if b.pet_kind and hit.hp > 0:
                pets.on_hit(self, hit, b.pet_kind, b.origin)
            if b.construct and hit.hp > 0:
                if b.construct.get("burn"):
                    ticks, damage, ratio = b.construct["burn"]
                    equipment.ignite(self, hit, ("turret", b.origin), ticks, damage + self.stat("stat_engineering") * ratio)
                if b.construct["type"] == "turret_damage_taken":
                    old = hit.vulnerability if hit.vulnerable_until > self.elapsed else 0
                    hit.vulnerability = min(30, old + 10)
                    hit.vulnerable_until = self.elapsed + 5
            radius = strikes.BLAST_RADIUS.get(b.weapon_id)
            if b.source_weapon and radius is None:
                events = b.source_weapon.rec().get("events", {})
                rules = events.get("effect_explode") or events.get("effect_explode_custom") or ()
                if any(self.rng.random() < rule.get("chance", 1) for _, _, rule in rules):
                    equipment.splash(self, hit, b.dmg, 70)
            if radius:
                self.sound_events.add("blast")
                radius *= max(0, 1.0 + self.stat("explosion_size") / 100.0)
                splash = b.dmg * 0.45
                self.blast_hits(hit.x, hit.y, splash, radius, hit, b.weapon_id, False,
                                direct_kills=int(not hit.neutral and hit.hp <= 0))
            if b.bounce > 0:
                target = self._nearest_enemy(b.x, b.y, hit)
                if target is None:
                    if boomerang:
                        b.spent = True
                        continue
                    return False
                angle = math.atan2(target.y - b.y, target.x - b.x)
                speed = math.hypot(b.vx, b.vy)
                b.vx, b.vy = math.cos(angle) * speed, math.sin(angle) * speed
                b.bounce -= 1
                b.dmg = max(1.0, b.dmg * (1.0 - min(0.9, b.bnd)))
                b.life = max(b.life, 0.6)
                b.hit_targets = {hit}
            elif b.pierce > 0:
                b.pierce -= 1
                b.dmg = max(1.0, b.dmg * (1.0 - min(0.9, b.prd)))
                if b.hit_targets is None:
                    b.hit_targets = set()
                b.hit_targets.add(hit)
            elif boomerang:
                b.spent = True
            else:
                return False
        return b.life > 0

    def _update_bullets(self, dt, starts=None, enemy_dt=None):
        if starts is None:
            starts = {}
        alive = []
        enemy_dt = dt if enemy_dt is None else enemy_dt
        for b in self.bullets:
            if not b.enemy:
                if self._advance_player_bullet(b, dt, starts):
                    alive.append(b)
                continue
            b.life -= enemy_dt
            if b.life <= 0:
                continue
            nx, ny = b.x + b.vx * enemy_dt, b.y + b.vy * enemy_dt
            if nx < 0 or ny < 0 or nx > self.map_w or ny > self.map_h:
                continue
            if self.deflect and math.hypot(nx-self.px, ny-self.py) < PLAYER_RADIUS + 75:
                target = self._nearest_enemy(nx, ny)
                if target:
                    base, ratio = self.deflect
                    a = math.atan2(target.y-ny, target.x-nx)
                    equipment.projectile(self, nx, ny, a, base + ratio * self.stat("stat_ranged_damage"))
                    continue
            if self.pets and pets.intercept(self, b, nx, ny):
                continue
            if math.hypot(nx - self.px, ny - self.py) < PLAYER_RADIUS + b.radius:
                self.damage_player(b.dmg)
                continue
            b.x, b.y = nx, ny
            alive.append(b)
        self.bullets = alive

    def _nearest_enemy(self, x, y, ignore=None):
        best, bd = None, 1e18
        for e in self.enemies:
            if e is ignore or e.hp <= 0 or e.neutral or e.charm_until > self.elapsed:
                continue
            d = (e.x - x) ** 2 + (e.y - y) ** 2
            if d < bd:
                best, bd = e, d
        return best

    # ------------------------------------------------------------ loot
    def kill_enemy(self, e, drop=True):
        if e not in self.enemies:
            return
        self.enemies.remove(e)
        if drop:
            if not e.neutral:
                self.kills += 1
                if (e.boss or e.elite) and self.elapsed - e.born_at <= 15:
                    self.challenges.peak("fast_boss", 1)
            elif e.eid == "tree":
                self.challenges.trees += 1
            equipment.killed(self, e)
            if not e.neutral:
                if self.stat("heal_on_kill") and self.rng.random() * 100 < self.stat("heal_on_kill"):
                    self._heal(1)
                equipment.chance_damage(self, "dmg_when_death")
        if e.boss and drop:
            self.dead_boss = 1
        if not drop:
            return
        # 材料
        if e.boss:
            chance = 1.0
        else:
            chance = 1.0 if self.wave < 5 else max(0.5, 1.0 - self.wave * 0.015)
        value = float(e.value) * (1.0 + self.stat("gold_drops") / 100.0
                                  + self.stat("enemy_gold_drops") / 100.0)
        value = max(value, MIN_GOLD_CHANCE * float(e.value))
        value *= 1.0 + self.stat("stat_luck") / 400.0
        if self.rng.random() <= chance:
            count = int(math.floor(value))
            if self.rng.random() <= (value - count):
                count += 1
            self.spawn_gold(count, e.x, e.y)
        # 消耗品
        luck = self.stat("stat_luck") / 100.0
        if e.neutral:
            self.spawn_consumable(e.x, e.y, 1)
            if self.rng.random() < e.item_chance:
                # Leave the apple visible next to the bonus crate.
                crate_x = e.x + 28 if e.x < self.map_w / 2.0 else e.x - 28
                self.spawn_consumable(crate_x, e.y, 2)
        elif e.item_chance >= 1.0 and e.boss:
            self.spawn_consumable(e.x, e.y, 2)
        elif self.rng.random() <= min(1.0, e.loot_chance * (1.0 + luck) * (1 + self.stat("enemy_fruit_drops"))):
            self.spawn_consumable(e.x, e.y, 1)
        elif self.rng.random() <= min(1.0, e.item_chance * (1.0 + luck)):
            self.spawn_consumable(e.x, e.y, 2)

    def spawn_gold(self, count, x, y):
        piles = None
        if len(self.golds) + count > MAX_GOLD:
            piles = [g for g in self.golds if g.kind == 0]
        for _ in range(count):
            if piles is not None and len(piles) >= MAX_GOLD:
                g = self.rng.choice(piles)
                g.value += 1
                continue
            g = Gold()
            g.x, g.y = x, y
            a = self.rng.uniform(0, math.pi * 2)
            r = self.rng.uniform(20, 90)
            g.vx = math.cos(a) * r * 2.2
            g.vy = math.sin(a) * r * 2.2
            g.kind = 0
            self.golds.append(g)
            if piles is not None:
                piles.append(g)

    def spawn_consumable(self, x, y, kind):
        g = Gold()
        g.x, g.y = x, y
        g.kind = kind          # 1 fruit / 2 box
        g.value = 1
        self.golds.append(g)

    def _update_golds(self, dt):
        keep = []
        radius = max(30.0, PICKUP_BASE_RADIUS * (1.0 + self.stat("pickup_range") / 100.0))
        for g in self.golds:
            g.t += dt
            dx = self.px - g.x
            dy = self.py - g.y
            d = math.hypot(dx, dy) or 1.0
            if g.kind == 0:
                if d < 26:
                    self.pickup(g)
                    continue
                if d < radius:
                    speed = 500.0 + min(1200.0, g.t * 600.0)
                    g.x += dx / d * speed * dt
                    g.y += dy / d * speed * dt
                else:
                    g.x += g.vx * dt
                    g.y += g.vy * dt
                    g.vx *= 0.86
                    g.vy *= 0.86
            else:
                if d < 34:
                    self.pickup(g)
                    continue
                if d < radius:
                    g.x += dx / d * 420.0 * dt
                    g.y += dy / d * 420.0 * dt
            keep.append(g)
        self.golds = keep

    def pickup(self, g):
        self.sound_events.add(("material", "apple", "crate")[g.kind])
        if g.kind == 0:
            val = g.value
            if self.rng.random() <= self.stat("chance_double_gold") / 100.0:
                val *= 2
            self.gold += val
            self.challenges.materials += val
            self.gain_xp(val)
            for weapon in self.weapons:
                if "reload_when_pickup_gold" in weapon.rec().get("events", {}):
                    weapon.cd = 0
            equipment.chance_damage(self, "dmg_when_pickup_gold")
            for stat, percent in self.role.get("dmg_when_pickup_gold", ()):
                if self.rng.random() < 0.75:
                    self._random_stat_hit(1 + self.stat(stat) * percent / 100.0)
            if self.rng.random() <= self.stat("heal_when_pickup_gold") / 100.0:
                self._heal(1)
        else:
            self.challenges.consumables += 1
            if self.hp >= self.max_hp:
                self._role_event("consumable_stats_while_max")
                self._role_event("temp_consumable_stats_while_max", True)
            equipment.timed_stats(self, "decaying_stats_on_consumable")
            for _ in range(int(self.stat("explode_on_consumable"))):
                self._role_explosion(False)
            for _, _, rule in self.equipment_events.get("explode_on_consumable", ()):
                if self.rng.random() < rule["chance"]:
                    equipment.blast(self, self.px, self.py, 10 + self.max_hp, 90)
            if g.kind == 2:
                for item, chance, _ in self.equipment_events.get("extra_item_in_crate", ()):
                    if self.rng.random() * 100 < chance:
                        slot = self._roll_item_slot() if item == "random" else {"id": item}
                        if slot:
                            self._add_item(slot["id"])
                self.gold += int(10 * (1.0 + self.stat("recycling_gains") / 25.0)) + int(self.stat("item_box_gold"))
            amount = 3 + self.stat("consumable_heal")
            duration = self.stat("consumable_heal_over_time")
            if duration > 0:
                self.scheduled_heal.append((duration, amount / duration))
                healed = 0
            else:
                healed = self._heal(amount)
            if healed:
                self.texts.append(FloatText(self.px, self.py - 34, "+%d" % int(healed), "§a"))

    # ------------------------------------------------------------ xp / level
    def _xp_threshold(self):
        return max(1, round((self.level + 4) ** 2 * (1 + self.stat("next_level_xp_needed") / 100.0)))

    def gain_xp(self, amount):
        mult = max(0, 1.0 + self.stat("xp_gain") / 100.0)
        self.xp += amount * mult
        while self.xp >= self.next_xp:
            self.xp -= self.next_xp
            self.level += 1
            if self.wave < 6:
                self.challenges.peak("early_level", self.level)
            self.sound_events.add("level")
            self.next_xp = self._xp_threshold()
            self._role_event("stats_on_level_up")
            self.stats.bump("stat_max_hp", 1.0)
            if not self.stat("no_heal"):
                self.hp = min(self.max_hp, self.hp + 1.0)
            slot_cap = self.stat("weapon_slot_upgrades")
            if slot_cap and self.stat("weapon_slot") < slot_cap:
                self.stats.add_rule("weapon_slot", 1)
            else:
                self.pending += 1
                self.pending_levels += 1

    # ------------------------------------------------------------ spawner
    def _update_spawner(self, dt):
        self.tree_time -= dt
        if self.tree_time <= 0:
            self.tree_time += 10.0
            for _ in range(1 + int(self.stat("trees"))):
                if self.rng.random() < 0.33:
                    self.spawn_enemy("tree")
        self.spawn_t -= dt
        if self.spawn_t <= 0 and self.spawn_queue:
            self.spawn_t = 0.05
            req = self.spawn_queue.pop(0)
            self.spawn_enemy(req["eid"], edge=req.get("edge", False),
                             dist_extra=req.get("dist", 0.0))
        self.group_t += dt
        if self.group_t < 0.25:
            return
        self.group_t = 0.0
        elapsed = self.elapsed
        for grp in self.wave_groups:
            g = grp["g"]
            timing = g[1]
            repeat = g[2]
            interval = g[3]
            reduce = g[4]
            min_iv = g[5]
            if not grp["done"]:
                if elapsed >= timing:
                    grp["done"] = True
                    self._spawn_from_group(grp)
                    if repeat > 0:
                        grp["next"] = self.time_left - max(0.0, elapsed - timing) + interval
                        grp["next"] = self.time_left - interval
                        grp["left"] = repeat - 1
                        grp["iv"] = interval
                    else:
                        grp["left"] = 0
            elif grp["left"] and grp["left"] > 0:
                if self.time_left <= grp["next"]:
                    self._spawn_from_group(grp)
                    grp["left"] -= 1
                    grp["iv"] = max(min_iv, grp["iv"] - reduce)
                    grp["next"] -= grp["iv"]

    # ------------------------------------------------------------ wave end
    def end_wave(self):
        self.challenges.sample(self)
        if 0 < self.hp <= 1:
            self.challenges.peak("one_hp", 1)
        self.cleared_wave = max(self.cleared_wave, self.wave)
        self.sound_events.add("clear")
        self.state = "levelup"
        survivors = sum(not e.neutral and e.hp > 0 for e in self.enemies)
        reward = int(round(survivors * self.stat("pacifist") / 100.0))
        self.gold += reward
        self.gain_xp(reward)
        self._role_event("stats_end_of_wave")
        pets.end_wave(self)
        for e in list(self.enemies):
            self.kill_enemy(e, False)
        self.enemies = []
        self.mines = []
        self.turrets = []
        self.bullets = []
        for g in self.golds:
            if g.kind == 0:
                # 波末自动拾取：材料既算金币也算经验（和原版 bonus_gold 的意图一致）
                self.challenges.materials += g.value
                self.gold += g.value
                self.gain_xp(g.value)
        self.golds = []
        # 收获
        h = self.stat("stat_harvesting")
        if h:
            val = int(round(h))
            if val >= 0:
                self.gold += val
                self.gain_xp(val)
            else:
                self.gold = max(0, self.gold + val)
        for _, price in self.role.get("convert_stats_end_of_wave", ()):
            chunks = int(self.gold * 0.5 / price)
            self.gold -= chunks * price
            self.stats.bump("stat_max_hp", chunks)
        if self.wave == self.total_waves and not self.endless:
            self.finish(True)
        else:
            self.open_levelup()

    def open_levelup(self):
        self.state = "levelup"
        if self.pending_levels <= 0:
            self.open_shop()
            return
        self.choices = self._roll_upgrades()
        if not self.choices:
            self.pending_levels = 0
            self.open_shop()

    def _roll_upgrades(self):
        pool = []
        for uid in T.UPGRADES:
            if uid in self.taken_upgrades or uid in self.banned_upgrades:
                continue
            pool.append(uid)
        if not pool:
            return []
        tier = self._upgrade_tier()
        out = []
        tries = 0
        while len(out) < UPGRADE_CHOICES and pool and tries < 60:
            tries += 1
            uid = self.rng.choice(pool)
            lvl = 1
            levels = T.UPGRADES[uid][1]
            if tier + 1 in levels:
                lvl = tier + 1
            elif levels:
                lvl = max(levels)
            out.append((uid, lvl))
            pool.remove(uid)
        return out

    def _upgrade_tier(self):
        # Wave-end choices are resolved in the order their levels were earned.
        lv = self.level - max(0, self.pending_levels - 1)
        if lv and lv % 5 == 0:
            return 3
        if lv >= 12:
            return 2
        if lv >= 6:
            return 1
        return 0

    def choose_upgrade(self, idx):
        if idx < 0 or idx >= len(self.choices):
            return
        uid, lvl = self.choices[idx]
        u = T.UPGRADES[uid]
        rec = u[1].get(lvl) or (list(u[1].values())[0] if u[1] else None)
        if rec:
            for k, v in rec[1]:
                self.stats.bump(k, v * (1 + self.stat("level_upgrades_modifications") / 100.0))
        self.taken_upgrades.add(uid)
        self.sound_events.add("upgrade")
        self.upgrades_taken.append((uid, lvl))
        self.pending_levels -= 1
        self.pending -= 1
        self._heal(1)
        if self.pending_levels > 0:
            self.choices = self._roll_upgrades()
            if not self.choices:
                self.open_shop()
            return
        self.open_shop()

    # ------------------------------------------------------------ shop
    def _tier_roll(self, wave):
        luck = self.stat("stat_luck") / 100.0
        rand = self.rng.random()
        tiers = [
            (3, 7, 0.0023, 0.08),
            (2, 3, 0.02, 0.25),
            (1, 1, 0.06, 0.60),
        ]
        for tier, minw, bonus, cap in tiers:
            base = max(0.0, (wave - 1 - minw) * bonus)
            if luck >= 0:
                extra = base * (1.0 + luck)
            else:
                extra = base / (1.0 + abs(luck))
            if rand <= min(extra, cap):
                return tier
        return 0

    def _price(self, base_value, wave, is_weapon=False, item_discount=0):
        value = float(base_value)
        if is_weapon:
            value *= 1.0 + self.stat("weapons_price") / 100.0
        factor = 1.0 + (self.stat("items_price") + item_discount) / 100.0
        return int(max(1.0, (value + wave + value * wave * 0.1) * factor))

    def shop_cost(self, material_price):
        return int(math.ceil(material_price / 20.0)) if self.stat("hp_shop") else material_price

    def can_afford(self, material_price):
        if self.stat("hp_shop"):
            return self.max_hp > self.shop_cost(material_price)
        return self.gold >= material_price

    def _pay_for_offer(self, material_price):
        self.challenges.peak("wallet", self.gold)
        if self.stat("hp_shop"):
            self.stats.bump("stat_max_hp", -self.shop_cost(material_price))
            self.hp = min(self.hp, self.max_hp)
        else:
            self.gold -= material_price

    def open_shop(self):
        self.state = "shop"
        equipment.on_shop_open(self)
        self.reroll_count = 0
        self.free_rerolls_used = 0
        self.shop = [slot for slot in self.shop if slot.get("locked")]
        self._fill_shop()
        self.hp = min(self.max_hp, self.hp)

    def _fill_shop(self):
        stock = self._replace_excess_offers()
        need = SHOP_SLOTS - len(self.shop)
        wave = max(1, self.wave)
        guaranteed = 0
        if wave <= 2:
            guaranteed = 2
        elif wave <= 5:
            guaranteed = 1
        guaranteed = max(guaranteed, int(self.stat("minimum_weapons_in_shop")))
        reserved = {}
        for iid, count in self.role.get("guaranteed_shop_items", ()):
            reserved[iid] = reserved.get(iid, 0) + count
        for iid, count in reserved.items():
            missing = count - stock[iid]
            for _ in range(min(need, missing)):
                if not self._can_add_item(iid, stock[iid]):
                    break
                self.shop.append(self._item_offer(iid))
                stock[iid] += 1
                need -= 1
        weapons_have = sum(1 for s in self.shop if s["kind"] == "w")
        for _ in range(need):
            slot = None
            want_weapon = False
            if wave <= 2:
                want_weapon = weapons_have < guaranteed
            elif wave <= 5:
                want_weapon = weapons_have < guaranteed
            else:
                want_weapon = weapons_have < guaranteed or self.rng.random() <= 0.35
            if self.weapon_slots_free() <= 0 and self.combinecandidates() <= 0:
                want_weapon = False
            if want_weapon:
                slot = self._roll_weapon_slot()
                if slot:
                    weapons_have += 1
            if slot is None:
                slot = self._roll_item_slot(stock)
            if slot:
                self.shop.append(slot)
                if slot["kind"] == "i":
                    stock[slot["id"]] += 1
            else:
                break

    def _replace_excess_offers(self):
        # Keep valid locks first, and reserve every unsold copy against the cap.
        stock = Counter()
        excess = []
        for idx in sorted(range(len(self.shop)), key=lambda i: not self.shop[i].get("locked")):
            slot = self.shop[idx]
            if slot["kind"] != "i" or slot.get("sold"):
                continue
            iid = slot["id"]
            if self._can_add_item(iid, stock[iid]):
                stock[iid] += 1
            else:
                excess.append(idx)
        for idx in excess:
            slot = self._roll_item_slot(stock) or self._roll_weapon_slot()
            self.shop[idx] = slot
            if slot and slot["kind"] == "i":
                stock[slot["id"]] += 1
        if excess:
            self.shop = [slot for slot in self.shop if slot is not None]
        return stock

    def combinecandidates(self):
        n = 0
        for w in self.weapons:
            if w.can_upgrade() and self._weapon_allowed(w.wid, w.lvl + 1, True):
                n += 1
        return n

    def _roll_weapon_slot(self):
        tier = max(int(self.stat("min_weapon_tier")), self._tier_roll(max(1, self.wave)))
        pool = []
        for wid, w in T.WEAPONS.items():
            rec = w[2].get(tier + 1)
            if rec and ((self.weapon_slots_free() > 0 and self._weapon_allowed(wid, tier + 1)) or self.combine_candidate(wid, tier + 1)):
                pool.append((wid, tier + 1))
        if not pool:
            return None
        # 想要的武器偏置
        owned = set(w.wid for w in self.weapons)
        n = min(len(owned), 6)
        chance_same_set = 0.35 + max(0.0, (6 - self.wave) * 0.04) + n * 0.01
        chance_same = 0.23 + max(0.0, (6 - self.wave) * 0.014) + n * 0.02
        rand = self.rng.random()
        filtered = pool
        if rand < chance_same:
            f = [p for p in pool if p[0] in owned]
            if f:
                filtered = f
        elif rand < chance_same_set:
            pass
        else:
            f = [p for p in pool if p[0] not in owned]
            if f:
                filtered = f
        wid, lvl = self.rng.choice(filtered)
        rec = T.WEAPONS[wid][2][lvl]
        return {"kind": "w", "id": wid, "lvl": lvl,
                "price": self._price(rec.get("cost", 10), max(1, self.wave), True),
                "locked": False}

    def _roll_item_slot(self, stock=None):
        tier = min(3, self._tier_roll(max(1, self.wave)) + self.reroll_tier_bonus)
        offered = stock if stock is not None else {}
        banned = set(self.banned_items)
        for group in self.role.get("banned_groups", ()):
            banned.update(roles.BANNED_GROUPS.get(group, ()))
        wanted = self.wanted_tags
        pool = []
        for iid, it in T.ITEMS.items():
            if it[1] != tier or iid in banned or not self._item_in_pool(iid):
                continue
            if not self._can_add_item(iid, offered.get(iid, 0)):
                continue
            pool.append(iid)
        if not pool:
            for iid, it in T.ITEMS.items():
                if (it[1] == 0 and iid not in banned and self._item_in_pool(iid)
                        and self._can_add_item(iid, offered.get(iid, 0))):
                    pool.append(iid)
        if not pool:
            return None
        if wanted and self.rng.random() <= 0.05:
            f = [i for i in pool if set(T.ITEMS[i][3]) & wanted]
            if f:
                pool = f
        return self._item_offer(self.rng.choice(pool))

    def _item_in_pool(self, iid):
        loot, danger, required, route = T.ITEM_ACCESS[iid][:4]
        return loot and self.difficulty >= danger and not route and not required

    def _item_offer(self, iid):
        price = self._price(T.ITEMS[iid][2], max(1, self.wave))
        for target, discount in self.role.get("specific_items_price", ()):
            if iid == target:
                price = self._price(T.ITEMS[iid][2], max(1, self.wave), item_discount=discount)
        return {"kind": "i", "id": iid, "price": price, "locked": False}

    def buy_shop(self, idx):
        if idx < 0 or idx >= len(self.shop):
            return False
        s = self.shop[idx]
        if s.get("sold") or s.get("locked"):
            return False
        price = s["price"]
        if not self.can_afford(price):
            self.say("最大生命值不足" if self.stat("hp_shop") else "材料不足")
            return False
        if s["kind"] == "w":
            wid, lvl = s["id"], s["lvl"]
            if self.weapon_slots_free() > 0 and self._weapon_allowed(wid, lvl):
                if self._add_weapon(wid, lvl) is None:
                    return False
            else:
                if not self.combine_weapons(wid, lvl):
                    self.say("武器槽已满")
                    return False
            self._pay_for_offer(price)
            s["sold"] = True
            self.say("购买 %s" % T.WEAPONS[wid][0])
        else:
            if not self._add_item(s["id"]):
                self.say("该道具已达持有上限")
                return False
            equipment.on_buy(self, s["id"])
            self._pay_for_offer(price)
            s["sold"] = True
            self._replace_excess_offers()
            self.say("购买 %s" % T.ITEMS[s["id"]][0])
        return True

    def toggle_lock(self, idx):
        if idx < 0 or idx >= len(self.shop):
            return
        s = self.shop[idx]
        if s.get("sold"):
            return
        s["locked"] = not s.get("locked")

    def reroll_price(self):
        if self.free_rerolls_used < int(self.stat("free_rerolls")):
            return 0
        wave = max(1, self.wave)
        delta = int(max(1.0, 0.4 * wave))
        normal = int(wave * 0.75) + delta + delta * self.reroll_count
        factor = max(0.1, 1.0 + self.stat("reroll_price") / 100.0)
        return int(math.ceil(normal * factor))

    def reroll(self):
        self.challenges.peak("wallet", self.gold)
        price = self.reroll_price()
        if self.gold < price:
            self.say("材料不足")
            return
        self.gold -= price
        for key, amount, rule in self.equipment_events.get("gain_stats_on_reroll", ()):
            if self.rng.random() * 100 < rule["value2"]:
                self.stats.bump(key, amount)
        self.hp = min(self.hp, self.max_hp)
        if price:
            self.reroll_count += 1
        else:
            self.free_rerolls_used += 1
        self.shop = [s for s in self.shop if s.get("locked")]
        self.reroll_tier_bonus = min(3, self.taken_items.get("item_goldfish", 0))
        for _ in range(self.taken_items.get("item_goldfish", 0)):
            equipment.change_item(self, "item_goldfish", "item_goldfish_used")
        self._fill_shop()
        self.reroll_tier_bonus = 0

    def weapon_sale_price(self, w):
        value = w.cost()
        price = self._price(value, max(1, self.wave), True)
        rec = max(1, int(price * max(0.01, min(1.0, 0.25 + self.stat("recycling_gains") / 100.0))))
        if value == 1:
            rec = 1
        return min(price, rec)

    def sell_weapon(self, idx):
        if idx < 0 or idx >= len(self.weapons) or self.stat("lock_current_weapons"):
            return
        w = self.weapons[idx]
        self.gold += self.weapon_sale_price(w)
        self._weapon_bonuses(w, -1)
        self.weapons.pop(idx)
        self._update_loadout()
        self.say("出售 %s" % w.name)

    def leave_shop(self):
        self.next_wave()

    # ------------------------------------------------------------ finish
    def finish(self, win):
        self.sound_events.add("victory" if win else "defeat")
        self.state = "over"
        self.reason = "通关！" if win else "你倒下了"
        self.win = win
        if win and self.cleared_wave >= self.total_waves:
            self.challenges.peak("victory", self.difficulty + 1)
        elif self.hp <= 0:
            self.challenges.peak("death", 1)

    # ------------------------------------------------------------ texts
    def _update_texts(self, dt):
        keep = []
        for t in self.texts:
            t.t -= dt
            t.y -= 28 * dt
            if t.t > 0:
                keep.append(t)
        self.texts = keep

    # ------------------------------------------------------------ view helpers
    def screen_of(self, x, y, scale, ox, oy):
        return ((x - self.cam_x) * scale + ox, (y - self.cam_y) * scale + oy)

    def hud(self):
        return {
            "wave": self.wave,
            "total": self.total_waves,
            "time": max(0.0, self.time_left),
            "hp": self.hp,
            "max_hp": self.max_hp,
            "gold": self.gold,
            "level": self.level,
            "xp": self.xp,
            "next_xp": self.next_xp,
            "kills": self.kills,
            "char": self.char_name,
        }
