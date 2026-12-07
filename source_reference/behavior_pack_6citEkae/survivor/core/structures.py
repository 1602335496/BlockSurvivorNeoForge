# -*- coding: utf-8 -*-
"""Deploy and update the structures granted by items and individual weapon tiers."""
import math
from .weapon_data import STRUCTURES

# Standard deviation as a fraction of each playable map dimension.
TURRET_SPAWN_SIGMA = 0.15


class Structure(object):
    def __init__(self, x, y, spec, cooldown=None):
        self.x, self.y = x, y
        self.spec = spec
        self.cooldown = max(0, spec["spawn"]) if cooldown is None else cooldown
        self.angle = self.action_angle = 0.0
        self.action_at = -1.0

    def act(self, elapsed, angle):
        self.action_at, self.action_angle = elapsed, angle


def _wave_positions(game, plans):
    count = len(plans)
    if not count:
        return []
    # Leave room for the base at the map edge. One site per cell prevents
    # overlapping bases without retrying random points on crowded maps.
    margin = min(32.0, game.map_w / 4.0, game.map_h / 4.0)
    width, height = game.map_w - 2 * margin, game.map_h - 2 * margin
    # Even the smallest playable map needs several sites around its center.
    cols, rows = max(5, int(width / 300)), max(4, int(height / 300))
    while cols * rows < count:
        if width / cols >= height / rows:
            cols += 1
        else:
            rows += 1
    cell_w, cell_h = width / cols, height / rows
    sites = [(margin + (col + game.rng.uniform(.25, .75)) * cell_w,
              margin + (row + game.rng.uniform(.25, .75)) * cell_h)
             for col in range(cols) for row in range(rows)]
    game.rng.shuffle(sites)
    turret_slots = [i for i, spec in enumerate(plans)
                    if spec["type"].startswith("turret") or spec["type"] == "tyler"]
    positions = [None] * count
    grouped = count > 1 and game.stat("group_structures")
    for index in turret_slots:
        # Draw a target from a 2D normal distribution, then reserve the nearest
        # unused site. No retries or overlapping bases on crowded maps.
        x = game.rng.gauss(game.map_w * .5, width * TURRET_SPAWN_SIGMA)
        y = game.rng.gauss(game.map_h * .5, height * TURRET_SPAWN_SIGMA)
        site = min(sites, key=lambda p: (p[0] - x) ** 2 + (p[1] - y) ** 2)
        positions[index] = site
        sites.remove(site)
        if grouped:
            break
    if grouped:
        anchor_x, anchor_y = positions[turret_slots[0]] if turret_slots else sites[-1]
        sites.sort(key=lambda p: (p[0] - anchor_x) ** 2 + (p[1] - anchor_y) ** 2,
                   reverse=True)
    for index, site in enumerate(positions):
        if site is None:
            positions[index] = sites.pop()
    return positions


def deploy(game):
    sources = [iid for iid, _ in game.items]
    sources.extend("%s_%d" % (w.wid, w.lvl) for w in game.weapons)
    plans = [STRUCTURES[key] for key in sources if key in STRUCTURES]
    game.gardens, game.turrets, game.mines = [], [], []
    for spec, (x, y) in zip(plans, _wave_positions(game, plans)):
        structure = Structure(x, y, spec)
        game.turrets.append(structure)
        if spec["type"] == "garden":
            game.gardens.append((x, y))
            structure.cooldown = spec["cooldown"] / 60.0


def fire(game, x, y, angle, damage, reach, spec):
    from .engine import Bullet
    bullet = Bullet()
    speed = max(1, spec.get("projectile_speed", 1000))
    bullet.x, bullet.y = bullet.origin = x, y
    bullet.vx, bullet.vy = speed * math.cos(angle), speed * math.sin(angle)
    bullet.life, bullet.dmg = reach / speed, damage
    bullet.pierce, bullet.construct = spec.get("piercing", 0), spec
    bullet.ico = "arrow"
    bullet.weapon_id = "weapon_rocket_launcher" if spec["type"] == "turret_rocket" else "weapon_pistol"
    bullet.crit = game.stat("structures_can_crit") > 0 and game.rng.random() * 100 < game.stat("stat_crit_chance")
    if bullet.crit:
        bullet.dmg *= 2
    game.bullets.append(bullet)


def update(game, dt):
    speed = max(0.1, 1 + game.stat("structure_attack_speed") / 100.0)
    for turret in game.turrets:
        x, y, spec = turret.x, turret.y, turret.spec
        kind = spec["type"]
        reach = max(25, spec["max_range"] + game.stat("structure_range"))
        radial = kind in ("tyler", "dart_trap")
        if kind == "turret_healing":
            target = (game.px, game.py)
        elif radial or kind in ("garden", "landmines"):
            target = None
        else:
            enemy = game._nearest_enemy(x, y)
            target = (enemy.x, enemy.y) if enemy is not None else None
        aim = None
        if target is not None and math.hypot(target[0] - x, target[1] - y) <= reach:
            aim = math.atan2(target[1] - y, target[0] - x)
            turn = (aim - turret.angle + math.pi) % (2 * math.pi) - math.pi
            turret.angle += max(-10 * dt, min(10 * dt, turn))
        turret.cooldown -= dt * speed
        if turret.cooldown > 0:
            continue
        damage = max(1, spec["damage"] + sum(game.stat(k) * n for k, n in spec["scaling_stats"]))
        turret.cooldown = max(0.05, spec["cooldown"] / 60.0)
        if kind == "garden":
            game.spawn_consumable(x, y, 1)
            turret.act(game.elapsed, 0.0)
        elif kind == "landmines":
            turret.cooldown = spec["spawn"]
            game.mines.append((game.px, game.py, damage))
        elif kind == "turret_healing":
            if aim is not None and game._heal(damage):
                turret.act(game.elapsed, aim)
        else:
            if not radial and aim is None:
                turret.cooldown = 0.1
                continue
            if kind == "dart_trap":
                turret.cooldown = spec["spawn"]
            count = max(1, spec["nb_projectiles"])
            aim = 0.0 if radial else aim
            turret.angle = aim
            turret.act(game.elapsed, aim)
            for i in range(count):
                fire(game, x, y, aim + 2 * math.pi * i / count, damage, reach, spec)
    for mine in game.mines[:]:
        x, y, damage = mine
        target = game._nearest_enemy(x, y)
        if target is None or math.hypot(target.x-x, target.y-y) > 45 + target.radius:
            continue
        game.mines.remove(mine)
        radius = 90 * max(0, 1 + game.stat("explosion_size") / 100.0)
        game.blast_hits(x, y, damage * (1 + game.stat("explosion_damage") / 100.0), radius, silent=False)
        game.sound_events.add("blast")
        game.impacts.append((x, y, game.elapsed, False, "rocket", radius))
