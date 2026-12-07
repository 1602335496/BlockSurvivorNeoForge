# -*- coding: utf-8 -*-
"""Screen-space battle poses shared by the client and the offline preview."""
import math

from survivor.core import art, engine, pets, strikes
from survivor.ui import layout

WORLD_SCALE = layout.DESIGN_W / engine.VIEW_W
# A late 30 Hz timer callback can span three 60 Hz display frames.
DISPLAY_DELAY = 0.05
# Time constant for the displayed camera when the player crosses the follow zone.
CAMERA_RESPONSE = 0.065
TURRET_STYLES = {"turret": "amber", "turret_flame": "ember", "turret_laser": "arcane",
                 "turret_rocket": "rocket", "turret_healing": "heal"}


def _sprite(texture, x, y, width, height=None, alpha=1.0):
    height = width if height is None else height
    return texture, (x - width / 2, y - height / 2, width, height), alpha


class MotionSnapshot(object):
    """World positions immediately before one simulation step."""
    def __init__(self, g):
        self.player = (g.px, g.py)
        self.camera = (g.cam_x, g.cam_y)
        self.elapsed = g.elapsed
        self.turret_angles = {turret: turret.angle for turret in g.turrets}
        self.positions = {obj: (obj.x, obj.y) for group in
                          (g.enemies, g.pets, g.bullets[:layout.BULLET_SLOTS],
                           g.golds, g.texts[:layout.DMG_SLOTS])
                          for obj in group}


def timed_view(g, history, latest_time, now):
    target = now - DISPLAY_DELAY
    end, end_time = None, latest_time
    for start_time, start in reversed(history):
        if start_time <= target and end_time > start_time:
            blend = min(1.0, (target - start_time) / (end_time - start_time))
            return BattleView(g, start, blend, end)
        end, end_time = start, start_time
    return BattleView(g, current=end)


class BattleView(object):
    def __init__(self, g, previous=None, blend=1.0, current=None):
        self.previous = previous
        self.current = current
        self.blend = blend
        self.cam_x, self.cam_y = current.camera if current else (g.cam_x, g.cam_y)
        px, py = current.player if current else (g.px, g.py)
        self.elapsed = current.elapsed if current else g.elapsed
        if previous is not None:
            self.cam_x, self.cam_y = self.between(previous.camera, self.cam_x, self.cam_y)
            px, py = self.between(previous.player, px, py)
            self.elapsed = previous.elapsed + (self.elapsed - previous.elapsed) * blend
        self.player_world = (px, py)
        self.player = self.screen(px, py)

    def follow_camera(self, previous, dt):
        """Ease the rendered world as one layer; keep fast players in view."""
        if previous is not None:
            decay = math.exp(-max(0.0, dt) / CAMERA_RESPONSE)
            self.cam_x -= self._camera_lag(self.cam_x - previous[0], decay, engine.VIEW_W)
            self.cam_y -= self._camera_lag(self.cam_y - previous[1], decay, engine.VIEW_H)
            self.player = self.screen(*self.player_world)
        return self.cam_x, self.cam_y

    @staticmethod
    def _camera_lag(distance, decay, extent):
        lag = distance * decay
        if abs(lag) < 0.025:
            return 0.0
        limit = extent * 0.12
        return max(-limit, min(limit, lag))

    def between(self, start, x, y):
        return (start[0] + (x - start[0]) * self.blend,
                start[1] + (y - start[1]) * self.blend)

    def screen(self, x, y):
        return (x - self.cam_x) * WORLD_SCALE, (y - self.cam_y) * WORLD_SCALE

    def object_position(self, obj):
        x, y = obj.x, obj.y
        if self.current is not None:
            x, y = self.current.positions.get(obj, (x, y))
        if self.previous is not None:
            start = self.previous.positions.get(obj)
            if start is not None:
                x, y = self.between(start, x, y)
        return self.screen(x, y)

    def turret_angle(self, turret):
        angle = self.current.turret_angles.get(turret, turret.angle) if self.current else turret.angle
        if self.previous is None:
            return angle
        start = self.previous.turret_angles.get(turret, angle)
        turn = (angle - start + math.pi) % (2 * math.pi) - math.pi
        return start + turn * self.blend


def combat_sprites(g, view=None):
    view = view or BattleView(g)
    px, py = view.player
    weapons = g.weapons[:layout.BATTLE_WEAPON_SLOTS]
    count = len(weapons)
    orbiting = count > 1
    bob = math.sin(view.elapsed * 18) * 2.3 if abs(g.move_x) + abs(g.move_y) > 0.1 else 0.0
    gear, attacks, impacts = [], [], []
    lean_x, lean_y = 0.0, 0.0

    for i, weapon in enumerate(weapons):
        size = 38 if count > 6 else (44 if orbiting else 48)
        ox, oy, rest = strikes.weapon_mount(i, count)
        x, y = px + ox * WORLD_SCALE, py + oy * WORLD_SCALE + bob
        aim = rest
        age = view.elapsed - weapon.attack_at
        family = weapon.family
        melee = family in strikes.MELEE_TIMING
        duration = weapon.windup + strikes.MELEE_TIMING[family][1] if melee else 0.23
        if weapon.attack_at >= 0 and 0 <= age < duration:
            angle = weapon.attack_angle
            ux, uy = math.cos(angle), math.sin(angle)
            side = 1 if (i + weapon.shots) % 2 else -1
            if melee:
                # Wind up, reach the target on the damage tick, then recover to the slot.
                prep = min(1.0, age / max(0.001, weapon.windup))
                after = max(0.0, (age - weapon.windup) / (duration - weapon.windup))
                back = max(0.0, (after - 0.22) / 0.78)
                recovery = 1.0 - back * back * (3.0 - 2.0 * back)
                blend = prep * recovery
                reach = max(9.0, weapon.attack_distance * WORLD_SCALE - 12.0)
                launch = max(0.0, (prep - 0.48) / 0.52)
                launch = launch * launch * (3 - 2 * launch)
                extension = 13.0 - 12 * math.sin(math.pi * prep) + (reach - 13) * launch
                angle_offset = 0.0
                lift = 0.0
                if family == "jab":
                    extension = reach
                    if orbiting:
                        side = 1 if i % 2 else -1
                elif family == "sweep":
                    angle_offset = side * (-1.38 * (1 - launch) + 1.35 * min(1, after * 2.6))
                elif family == "slam":
                    lift = -38 * math.sin(math.pi * prep)
                    angle_offset = side * (1 - launch) * 1.4
                lane = side * (9 if family == "jab" else 4)
                strike = angle + angle_offset
                tx = x + math.cos(strike) * extension - uy * lane
                ty = y + math.sin(strike) * extension + ux * lane + lift
                if age >= weapon.windup and after < 0.85:
                    alpha = (1.0 - after / 0.85) ** 0.65
                    if family == "slam":
                        phase = min(2, int(after * 5))
                        ring = art.BATTLE_DIR + "hit_slam_%d" % phase
                        sprite = _sprite(ring, x + ux * weapon.attack_distance * WORLD_SCALE,
                                         y + uy * weapon.attack_distance * WORLD_SCALE,
                                         2.3 * strikes.SLAM_RADIUS * WORLD_SCALE, alpha=alpha)
                    else:
                        effect = "sweep" if family == "sweep" else "release_" + family
                        sprite = _sprite(art.directional_texture(effect, strike), tx, ty,
                                         76 if family == "sweep" else 57, alpha=alpha)
                    attacks.append((age, sprite))
                force = (1 - after) * launch * (4 if family == "slam" else 2)
            else:
                after = age / duration
                blend = 1 - after * after * (3.0 - 2.0 * after)
                kick = (1 - after) ** 2
                recoil = 14 if family in ("scatter", "rocket") else 7
                muzzle = weapon.muzzle * WORLD_SCALE
                strike = angle - side * kick * (0.30 if family == "scatter" else 0.12)
                if age < 0.12:
                    effect = "shot_amber" if family == "amber" else "release_" + family
                    attacks.append((age, _sprite(art.directional_texture(effect, angle),
                                   x + ux * (muzzle + 8), y + uy * (muzzle + 8),
                                   61 if family == "scatter" else 43, alpha=1 - age / 0.12)))
                force = -kick
            if family == "jab":
                # Pull back at this fist's own mount, then punch to the contact point.
                travel = launch * recovery
                pull = 12.0 * math.sin(math.pi * prep) * (1.0 - launch)
                x += (tx - x) * travel - ux * pull
                y += (ty - y) * travel - uy * pull
            elif not melee:
                # Each barrel fires from its own slot and kicks back along its aim.
                x -= ux * recoil * kick
                y -= uy * recoil * kick
            else:
                x += (tx - x) * blend
                y += (ty - y) * blend
            aim = rest + ((strike - rest + math.pi) % (2 * math.pi) - math.pi) * blend
            lean_x += ux * force
            lean_y += uy * force

        gear.append(_sprite(art.battle_weapon_texture(weapon.wid, aim),
                            x, y, size))

    for x, y, at, critical, family, blast_radius in g.impacts:
        progress = (view.elapsed - at) / 0.23
        if 0 <= progress < 1:
            sx, sy = view.screen(x, y)
            phase = min(2, int(progress * 3))
            effect = "critical" if critical and phase == 0 else "hit_%s_%d" % (family, phase)
            size = (51 if critical else 37) + 12 * progress
            if blast_radius:
                effect = "hit_rocket_%d" % phase
                size = 2.3 * blast_radius * WORLD_SCALE
            impacts.append(_sprite(art.BATTLE_DIR + effect, sx, sy - 3,
                                   size, alpha=(1.0 - progress) ** 0.55))

    for x, y, _, _, _ in g.fire_pools:
        sx, sy = view.screen(x, y)
        if 0 <= sx <= layout.DESIGN_W and 0 <= sy <= layout.DESIGN_H:
            phase = int(view.elapsed * 8) % 3
            impacts.append(_sprite(art.BATTLE_DIR + "hit_rocket_%d" % phase, sx, sy, 92, alpha=.65))
    for x, y, _ in g.dig_sites:
        sx, sy = view.screen(x, y)
        if 0 <= sx <= layout.DESIGN_W and 0 <= sy <= layout.DESIGN_H:
            impacts.append(_sprite(art.survivor_item_texture("item_dig_site"), sx, sy, 40))
    for x, y, end in g.fire_trail[::2]:
        sx, sy = view.screen(x, y)
        if 0 <= sx <= layout.DESIGN_W and 0 <= sy <= layout.DESIGN_H:
            impacts.append(_sprite(art.survivor_item_texture("item_magma_boots"), sx, sy, 19, alpha=min(.75, end-view.elapsed)))
    for pet in g.pets:
        if view.elapsed < pet.aura_until:
            sx, sy = view.object_position(pet)
            size = pets.BOT_SLOW_RADIUS * 2 * WORLD_SCALE
            pulse = .27 + .12 * math.sin(view.elapsed * 9)
            impacts.append(_sprite(art.BATTLE_DIR + "bot_slow", sx, sy, size, alpha=pulse))

    head_x = px if orbiting else px + max(-5, min(5, lean_x))
    head_y = py + bob if orbiting else py + bob - 4 + max(-4, min(4, lean_y))
    player = _sprite(art.battle_player_texture(g.char_id), head_x, head_y, layout.PLAYER_SIZE,
                     alpha=0.60 if g.iframe > 0.05 else 1.0)
    attacks.sort(key=lambda entry: entry[0])
    return player, gear, [sprite for _, sprite in attacks[:layout.ATTACK_SLOTS]], impacts


def ground_sprites(g, view):
    sprites = []
    for pet in g.pets:
        x, y = view.object_position(pet)
        if pet.kind == "wandering_bot":
            facing = "left" if pet.facing_left else "right"
            step = int(pet.walk_distance / 12) % 4
            texture = art.BATTLE_DIR + "wandering_bot_%s_%d" % (facing, step)
            sprites.append((pet, _sprite(texture, x, y - 8, 49)))
            continue
        bob = 2.8 * math.sin(view.elapsed * 10 + pet.phase) if pet.hp > 0 and pet.kind not in pets.EGGS else 0
        sprites.append((pet, _sprite(art.survivor_item_texture("item_" + pet.kind), x, y - 3 + bob,
                                     38, alpha=1.0 if pet.hp > 0 else .4)))
    for turret in g.turrets:
        kind = turret.spec["type"]
        if kind == "landmines":
            continue
        x, y = view.object_position(turret)
        age = view.elapsed - turret.action_at
        firing = turret.action_at >= 0 and 0 <= age < .15
        if kind in TURRET_STYLES:
            angle = turret.action_angle if firing else view.turret_angle(turret)
            pose = "fire" if firing else "idle"
            texture = art.directional_texture("construct_%s_%s" % (TURRET_STYLES[kind], pose), angle)
            sprites.append((turret, _sprite(texture, x, y - 4, 58)))
        elif kind == "tyler":
            pose = "release" if firing else ("charge" if turret.cooldown < .36 else "rest")
            sprites.append((turret, _sprite(art.BATTLE_DIR + "tyler_" + pose, x, y - 6, 49)))
        else:
            size = 36 + 5 * (1 - age / .15) if firing else 36
            key = "bleeding_turret" if kind == "turret_damage_taken" else kind
            sprites.append((turret, _sprite(art.survivor_item_texture("item_" + key), x, y, size)))
    for mine in g.mines:
        x, y = view.screen(mine[0], mine[1])
        sprites.append((("mine", mine[0], mine[1]), _sprite(
            art.survivor_item_texture("item_landmines"), x, y, 22)))
    # Apples and crates take precedence over ordinary materials when the pool is full.
    for pickup in sorted(g.golds, key=lambda pickup: not pickup.kind):
        x, y = view.object_position(pickup)
        texture = (art.GOLD_ICON, art.FRUIT_ICON, art.BOX_ICON)[pickup.kind]
        sprites.append((pickup, _sprite(texture, x, y, 24 if pickup.kind else 14)))
    visible = []
    seen = set()
    for owner, sprite in sprites:
        _, (x, y, width, height), _ = sprite
        if owner not in seen and x + width > 0 and y + height > 0 and x < layout.DESIGN_W and y < layout.DESIGN_H:
            visible.append((owner, sprite))
            seen.add(owner)
    return visible


def projectile_sprite(g, bullet, view=None):
    view = view or BattleView(g)
    sx, sy = view.object_position(bullet)
    if bullet.enemy:
        angle = math.atan2(bullet.vy, bullet.vx)
        return _sprite(art.directional_texture("enemy_fire", angle), sx, sy, 34)
    if bullet.construct:
        kind = bullet.construct["type"]
        style = "arcane" if kind == "tyler" else TURRET_STYLES.get(kind, "amber")
    else:
        style = strikes.family(bullet.weapon_id)
    angle = math.atan2(bullet.vy, bullet.vx)
    if style == "throw":
        spin = view.elapsed * 15.0 if bullet.weapon_id != "weapon_sticky_grenade" else 0.0
        return _sprite(art.battle_weapon_texture(bullet.weapon_id, angle + spin), sx, sy, 33)
    size = 26 if style in ("stone", "scatter") else 41
    return _sprite(art.directional_texture("bolt_" + style, angle), sx, sy,
                   size * (1.16 if bullet.crit else 1.0))
