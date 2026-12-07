# -*- coding: utf-8 -*-
"""Ticket milestones and the persistent supply locker."""
import copy


CONFIG = "survivor_supply_locker_v1"
TICKETS = ("铁券", "金券", "钻石券")
TICKET_IDS = tuple("sheng_xcz:%s_ticket" % metal for metal in ("iron", "gold", "diamond"))
# Positions also identify unclaimed prizes in existing saves.
PRIZES = (
    ("面包", "bread", "minecraft:bread"),
    ("煤炭", "coal", "minecraft:coal"),
    ("绿宝石", "emerald", "minecraft:emerald"),
    ("铁锭", "iron_ingot", "minecraft:iron_ingot"),
    ("金苹果", "apple_golden", "minecraft:golden_apple"),
    ("钻石", "diamond", "minecraft:diamond"),
    ("铜锭", "copper_ingot", "minecraft:copper_ingot"),
    ("金锭", "gold_ingot", "minecraft:gold_ingot"),
    ("青金石", "dye_powder_blue", "minecraft:lapis_lazuli"),
    ("附魔之瓶", "experience_bottle", "minecraft:experience_bottle"),
    ("下界合金碎片", "netherite_scrap", "minecraft:netherite_scrap"),
    ("下界合金锭", "netherite_ingot", "minecraft:netherite_ingot"),
)
# Entries are (stable prize index, percent chance); each pool totals 100.
POOLS = (((0, 40), (1, 30), (6, 20), (3, 10)),
         ((7, 40), (8, 30), (2, 20), (9, 10)),
         ((5, 45), (4, 30), (10, 20), (11, 5)))
RARITIES = ("§f普通", "§a稀有", "§d史诗")
RANK = dict((prize, (0, 0, 1, 2)[slot])
            for pool in POOLS for slot, (prize, _) in enumerate(pool))


def roll(tier, count, rng):
    picks = []
    for _ in range(count):
        value = rng.randrange(100)
        for prize, weight in POOLS[tier]:
            if value < weight:
                picks.append(prize)
                break
            value -= weight
    return picks


def milestones(cleared, kills, difficulty):
    return [cleared + kills // 100,
            cleared // 5 + (cleared // 5 if difficulty >= 3 else 0),
            int(cleared >= 20) + max(0, cleared - 20) // 5
            + (cleared // 10 if difficulty >= 5 else 0)]


def describe(counts):
    return "  ".join("%s ×%d" % (name, n) for name, n in zip(TICKETS, counts) if n)


class Locker(object):
    def __init__(self, config):
        self.config = config
        raw = config.GetConfigData(CONFIG, False) or {}
        def padded(key):
            values = raw.get(key, [])
            return (list(values) + [0] * len(PRIZES))[:len(PRIZES)]
        self.data = {"earned": raw.get("earned", raw.get("tickets", [0, 0, 0])),
                     "stock": padded("stock"), "received": padded("received"),
                     "last": raw.get("last", []), "receipt": raw.get("receipt", 0),
                     "order": raw.get("order", [])}

    def commit(self, data):
        if self.config.SetConfigData(CONFIG, data, False) == False:
            raise IOError("supply locker write failed")
        self.data = data

    def credit(self, counts):
        data = copy.deepcopy(self.data)
        data["earned"] = [a + b for a, b in zip(data["earned"], counts)]
        self.commit(data)

    def order(self, tier, count):
        if self.data["order"] or tier not in (0, 1, 2) or count not in (1, 10):
            return False
        data = copy.deepcopy(self.data)
        data["order"] = [data["receipt"] + 1, tier, count]
        self.commit(data)
        return True

    def settle(self, receipt, picks):
        order = self.data["order"]
        if not order or receipt != order[0]:
            return False
        if picks and (len(picks) != order[2] or any(i not in dict(POOLS[order[1]]) for i in picks)):
            return False
        data = copy.deepcopy(self.data)
        data["order"] = []
        data["receipt"] = receipt
        if picks:
            data["last"] = list(picks)
            for prize in picks:
                data["stock"][prize] += 1
        self.commit(data)
        return True

    def confirm_delivery(self, index, receipt):
        if not 0 <= index < len(PRIZES) or self.data["stock"][index] < 1 or receipt != self.data["received"][index] + 1:
            return False
        data = copy.deepcopy(self.data)
        data["stock"][index] -= 1
        data["received"][index] = receipt
        self.commit(data)
        return True
