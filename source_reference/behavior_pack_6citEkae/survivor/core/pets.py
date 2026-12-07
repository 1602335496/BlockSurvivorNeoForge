# -*- coding: utf-8 -*-
"""Item companions and their interactions with the battle arena."""
import math

from . import equipment

# Base damage, scaling attribute, coefficient, cooldown (ticks), range, shot speed.
ATTACKS = {
    "bonk_dog": (10, "stat_melee_damage", .60, 28, 150, 0),
    "blazemander": (1, "stat_elemental_damage", .01, 22, 150, 0),
    "ratzilla": (5, "stat_max_hp", .10, 25, 150, 0),
    "hungry_hungry_dinosaur": (14, "stat_max_hp", .25, 28, 150, 0),
    "catling_gun": (10, "stat_ranged_damage", .60, 55, 500, 3000),
    "mosquitor": (5, "stat_ranged_damage", .75, 45, 400, 2000),
    "bot_o_mine": (10, "stat_engineering", 1, 32, 300, 3000),
}
EGGS = {"dino_egg": "item_dino_egg_2", "dino_egg_2": "item_dino_egg_1", "dino_egg_1": "item_ammosaurus"}
KINDS = set(ATTACKS) | set(EGGS) | {"ammosaurus", "lootworm", "scapegoat", "jellyshield", "doc_moth", "wandering_bot"}
BOT_SLOW_RADIUS = 136


class Pet(object):
    def __init__(self, game, kind, index, phase):
        self.kind, self.index, self.phase = kind, index, phase
        self.x = game.px + 90 * math.cos(phase)
        self.y = game.py + 90 * math.sin(phase)
        self.hp = game.max_hp
        self.cooldown = self.revive = 0.0
        self.special = 4.0 if kind == "blazemander" else 5.0
        self.weapon = None
        self.aura_until = 0.0
        self.walk_distance = 0.0
        self.facing_left = False


def deploy(game):
    kinds = [iid[5:] for iid, _ in game.items if iid[5:] in KINDS]
    game.pets = [Pet(game, kind, i, 2 * math.pi * i / len(kinds)) for i, kind in enumerate(kinds)]
    from .engine import Weapon
    count = {}
    for pet in game.pets:
        index = count.get(pet.kind, 0)
        pet.copy_index = (pet.kind, index)
        count[pet.kind] = index + 1
        if pet.kind == "ammosaurus" and game.weapons:
            best = max(game.weapons, key=lambda w: (w.lvl, w.cost(), game._weapon_params(w)["dmg"]))
            pet.weapon = Weapon(best.wid, best.lvl)
    game.decoys = [pet for pet in game.pets if pet.kind in EGGS or pet.kind == "scapegoat"]
    game.doc_aura = False


def end_wave(game):
    for pet in game.pets:
        if pet.kind in EGGS and pet.hp > 0:
            equipment.change_item(game, "item_" + pet.kind, EGGS[pet.kind])
    game.pets, game.decoys, game.doc_aura = [], [], False


def decoy(game, x, y):
    choices = [pet for pet in game.decoys if pet.hp > 0 and
               (pet.kind == "scapegoat" or math.hypot(x-pet.x, y-pet.y) < 150)]
    return min(choices, key=lambda pet: (pet.x-x)**2 + (pet.y-y)**2) if choices else None


def intercept(game, bullet, nx, ny):
    dx, dy = nx-bullet.x, ny-bullet.y
    length = dx*dx + dy*dy
    for p in game.pets:
        if p.hp <= 0 or not (p.kind == "jellyshield" or p in game.decoys):
            continue
        t = min(1, max(0, ((p.x-bullet.x)*dx + (p.y-bullet.y)*dy) / length)) if length else 0
        if math.hypot(bullet.x + dx*t - p.x, bullet.y + dy*t - p.y) < 20 + bullet.radius:
            if p.kind != "jellyshield":
                p.hp -= bullet.dmg
            return True
    return False


def move(pet, x, y, speed, dt, game):
    dx, dy = x-pet.x, y-pet.y
    dist = math.hypot(dx, dy)
    if dist:
        step = min(1, speed * dt / dist)
        nx = max(16, min(game.map_w-16, pet.x + dx * step))
        ny = max(16, min(game.map_h-16, pet.y + dy * step))
        if pet.kind == "wandering_bot":
            if abs(nx - pet.x) > .15:
                pet.facing_left = nx < pet.x
            pet.walk_distance += math.hypot(nx - pet.x, ny - pet.y)
        pet.x, pet.y = nx, ny


def fire(game, pet, angle, damage, reach, speed):
    from .engine import Bullet
    b = Bullet()
    b.x, b.y, b.dmg = pet.x, pet.y, damage
    b.vx, b.vy = speed * math.cos(angle), speed * math.sin(angle)
    b.life, b.ico = reach / speed, "arrow"
    b.weapon_id = "weapon_wand" if pet.kind == "blazemander" else "weapon_pistol"
    b.pet_kind, b.origin = pet.kind, pet
    game.bullets.append(b)


def on_hit(game, enemy, kind, source):
    if kind == "mosquitor":
        enemy.vulnerability = max(enemy.vulnerability if enemy.vulnerable_until > game.elapsed else 0, 30)
        enemy.vulnerable_until = enemy.marked_until = game.elapsed + 5
    elif kind == "blazemander":
        equipment.ignite(game, enemy, source, 5, 3 + .5 * game.stat("stat_elemental_damage"))


def forage(game, pet, dt):
    hungry = pet.kind == "hungry_hungry_dinosaur"
    choices = [g for g in game.golds if g.kind == (1 if hungry else 0) and math.hypot(g.x-pet.x, g.y-pet.y) < 600]
    if not hungry:
        choices.extend(e for e in game.enemies if e.neutral and math.hypot(e.x-pet.x, e.y-pet.y) < 600)
    if not choices:
        return False
    obj = min(choices, key=lambda a: (a.x-pet.x)**2 + (a.y-pet.y)**2)
    move(pet, obj.x, obj.y, 360, dt, game)
    if math.hypot(obj.x-pet.x, obj.y-pet.y) <= 26:
        if obj in game.enemies:
            game.hit_enemy(obj, obj.max_hp, 0, 1, 0, 0)
        else:
            game.golds.remove(obj)
            if hungry:
                key = pet.copy_index
                game.pet_growth[key] = game.pet_growth.get(key, 0) + 1
            else:
                if game.rng.random() < .1:
                    obj.value *= 2
                game.pickup(obj)
    return True


def update(game, dt):
    game.doc_aura = False
    for p in game.pets:
        kind = p.kind
        if kind in EGGS:
            continue
        if p.hp <= 0:
            if kind == "scapegoat":
                p.revive = p.revive + dt if math.hypot(p.x-game.px, p.y-game.py) <= 100 else 0
                if p.revive >= 2:
                    p.hp, p.revive = game.max_hp, 0
            continue
        target = game._nearest_enemy(p.x, p.y)
        if kind == "mosquitor":
            choices = [e for e in game.enemies if not e.neutral and e.marked_until <= game.elapsed
                       and e.charm_until <= game.elapsed]
            target = min(choices, key=lambda e: (e.x-p.x)**2 + (e.y-p.y)**2) if choices else None
        if kind in ("lootworm", "hungry_hungry_dinosaur") and forage(game, p, dt):
            continue
        angle = game.elapsed * (.6 if kind == "mosquitor" else .9) + p.phase
        radius = 165 if kind == "wandering_bot" else 95
        x, y = game.px + radius * math.cos(angle), game.py + radius * math.sin(angle)
        if target and kind in ("bonk_dog", "blazemander", "ratzilla", "hungry_hungry_dinosaur", "ammosaurus") and math.hypot(target.x-game.px, target.y-game.py) < 600:
            x, y = target.x, target.y
        if kind in ("doc_moth", "scapegoat"):
            x = game.map_w / 2 + .37 * game.map_w * math.cos(.4 * angle)
            y = game.map_h / 2 + .37 * game.map_h * math.sin(.65 * angle)
        move(p, x, y, 300, dt, game)
        if kind == "doc_moth":
            game.doc_aura |= math.hypot(p.x-game.px, p.y-game.py) <= 200
        if kind == "wandering_bot":
            for e in game.enemies:
                if not e.neutral and math.hypot(e.x-p.x, e.y-p.y) <= BOT_SLOW_RADIUS:
                    p.aura_until = game.elapsed + .24
                    if e.slow_until <= game.elapsed or e.slow_percent <= 50:
                        e.slow_until = max(e.slow_until, game.elapsed + .12)
                        e.slow_percent = 50
        if kind == "ammosaurus" and p.weapon:
            w = p.weapon
            w.cd -= dt
            if target and w.cd <= 0:
                params = game._weapon_params(w)
                if math.hypot(target.x-p.x, target.y-p.y) <= params["rmax"] + target.radius:
                    game._fire(w, params, target, (p.x, p.y))
                    if params["melee"]:
                        game._melee_hit(w, params, w.attack_angle, (p.x, p.y))
                        w.pending = None
                    reload = w.rec().get("reload")
                    factor = reload[1] / w.rec()["cd"] if reload and w.shots % reload[0] == 0 else 1
                    w.cd = params["cd"] * factor / 60.0
        if kind not in ATTACKS:
            continue
        base, stat, ratio, cooldown, reach, speed = ATTACKS[kind]
        bonus = sum(game.stat(k) * n / 100.0 for k, n, _ in game.equipment_events.get("weapon_scaling_stats", ()))
        damage = max(1, (base + ratio * game.stat(stat) + bonus + game.pet_growth.get(p.copy_index, 0)) *
                     (1 + game.stat("stat_percent_damage") / 100.0))
        p.special -= dt
        if p.special <= 0:
            p.special = 4 if kind == "blazemander" else 5
            if kind == "blazemander":
                for i in range(8):
                    fire(game, p, math.pi * i / 4, damage, 300, 600)
            elif kind == "bot_o_mine":
                game.mines.append((p.x, p.y, damage))
            elif kind == "bonk_dog" and target:
                move(p, target.x, target.y, 320, 1, game)
                equipment.blast(game, p.x, p.y, 8 + .4 * game.stat("stat_melee_damage"), 110)
        p.cooldown -= dt
        if target is None or p.cooldown > 0 or math.hypot(target.x-p.x, target.y-p.y) > reach + target.radius:
            continue
        p.cooldown = cooldown / 60.0
        if kind == "catling_gun" and (math.hypot(p.x-game.px, p.y-game.py) <= 150 or
                any(other is not p and math.hypot(p.x-other.x, p.y-other.y) <= 150 for other in game.pets)):
            p.cooldown *= .5
        if speed:
            fire(game, p, math.atan2(target.y-p.y, target.x-p.x), damage, reach, speed)
        else:
            game.hit_enemy(target, damage, 0, 1, 0, 0)
            on_hit(game, target, kind, p)
