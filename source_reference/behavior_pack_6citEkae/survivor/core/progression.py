# -*- coding: utf-8 -*-
"""Character challenges for the playable roster. Profile data belongs to this world."""
from . import tables

KEY = "survivor_character_progress_v1"
STARTERS = frozenset("character_" + name for name in ("well_rounded", "brawler", "crazy", "ranger", "mage"))
# Each metric records a personal best except for the three lifetime counters.
RULES = {}
def rule(role, metric, target, description):
    RULES["character_" + role] = (metric, target, description)

for role, count in (("old", 300), ("mutant", 2000), ("loud", 5000), ("wildling", 10000), ("gladiator", 20000)):
    rule(role, "kills", count, "累计击败 %d 个敌人" % count)
for role, count in (("lucky", 300), ("generalist", 2000), ("multitasker", 5000), ("pacifist", 10000), ("saver", 20000)):
    rule(role, "materials", count, "累计收集 %d 个材料" % count)
for danger, role in enumerate(("one_arm", "bull", "soldier", "masochist", "knight", "demon", "wounded")):
    rule(role, "victory", danger + 1, "在危险 %d 或更高难度通关第 20 波" % danger)
rule("chunky", "death", 1, "首次在战斗中阵亡")
rule("sick", "negative_regen", 5, "生命再生降至 -5 或更低")
rule("farmer", "harvesting", 200, "收获达到 200")
rule("ghost", "dodge", 60, "闪避达到 60%")
rule("speedy", "speed", 50, "速度加成达到 50%")
rule("entrepreneur", "wallet", 3000, "同时持有 3000 个材料")
rule("engineer", "turrets", 5, "在场地上同时部署 5 座炮台")
rule("explorer", "trees", 50, "累计打破 50 棵树")
rule("doctor", "wave_heal", 200, "在同一波战斗中实际恢复 200 点生命")
rule("artificer", "blast", 15, "用同一次爆炸击败 15 个敌人")
rule("streamer", "negative_speed", 20, "速度加成降至 -20% 或更低")
rule("glutton", "consumables", 20, "单局拾取 20 个消耗品")
rule("jack", "fast_boss", 1, "在精英或首领出现后的 15 秒内击败它")
rule("lich", "hp", 100, "最大生命值达到 100")
rule("apprentice", "level", 20, "单局达到 20 级")
rule("fisherman", "bait", 2, "单局获得 2 个诱饵")
rule("golem", "one_hp", 1, "以 1 点生命完成一波")
rule("king", "legendary", 3, "同时装备 3 把 IV 级武器")
rule("renegade", "common", 10, "同时持有 10 种不同的 I 级道具")
rule("baby", "early_level", 10, "第 6 波开始前达到 10 级")
rule("vagabond", "different", 6, "同时装备 6 种不同的武器")
rule("technomage", "element_structures", 3, "元素伤害达到 10，同时拥有 3 个构筑物")
rule("vampire", "lifesteal", 40, "生命窃取达到 40%")

LIFETIME = ("kills", "materials", "trees")


class RunProgress(object):
    def __init__(self):
        self.materials = self.trees = self.consumables = 0
        self.healed = 0.0
        self.best = {}
        self.accounted = {}

    def peak(self, key, value):
        if value > self.best.get(key, 0):
            self.best[key] = value

    def sample(self, game):
        if not game.wave:
            return
        speed = game.stat("stat_speed")
        self.peak("speed", speed)
        self.peak("negative_speed", -speed)
        self.peak("negative_regen", -game.stat("stat_hp_regeneration"))
        for metric, stat in (("harvesting", "stat_harvesting"), ("dodge", "stat_dodge"),
                             ("lifesteal", "stat_lifesteal")):
            self.peak(metric, game.stat(stat))
        self.peak("hp", game.max_hp)
        self.peak("level", game.level)
        if game.wave < 6:
            self.peak("early_level", game.level)
        self.peak("wallet", game.gold)
        self.peak("bait", game.taken_items.get("item_bait", 0))
        self.peak("consumables", self.consumables)
        self.peak("different", len(set(w.wid for w in game.weapons)))
        self.peak("legendary", sum(w.lvl == 4 for w in game.weapons))
        self.peak("common", sum(tables.ITEMS[iid][1] == 0 for iid in game.taken_items))
        self.peak("turrets", sum(t.spec["type"].startswith("turret") for t in game.turrets))
        if game.stat("stat_elemental_damage") >= 10:
            self.peak("element_structures", game.structure_count)


class Profile(object):
    def __init__(self):
        self.values = {}
        self.loaded = self.dirty = False

    def load(self, config):
        if not self.loaded:
            saved = config.GetConfigData(KEY, False) or {}
            # Local progress may have accumulated while storage was unavailable.
            for key, value in saved.items():
                if key in LIFETIME:
                    self.values[key] = self.values.get(key, 0) + value
                else:
                    self.values[key] = max(self.values.get(key, 0), value)
            self.loaded = True

    def save(self, config):
        self.load(config)
        if self.dirty:
            if config.SetConfigData(KEY, dict(self.values), False) == False:
                raise IOError("character progress write failed")
            self.dirty = False

    def unlocked(self, cid):
        if cid in STARTERS:
            return True
        if cid not in RULES:
            return False
        metric, target, _ = RULES[cid]
        return self.values.get(metric, 0) >= target

    def record(self, game):
        if not game.wave:
            return []
        run = game.challenges
        run.sample(game)
        before = set(cid for cid in RULES if self.unlocked(cid))
        for key, total in (("kills", game.kills), ("materials", run.materials), ("trees", run.trees)):
            delta = total - run.accounted.get(key, 0)
            if delta > 0:
                self.values[key] = self.values.get(key, 0) + delta
                run.accounted[key] = total
                self.dirty = True
        for key, value in run.best.items():
            if value > self.values.get(key, 0):
                self.values[key] = value
                self.dirty = True
        return sorted(cid for cid in RULES if cid not in before and self.unlocked(cid))
