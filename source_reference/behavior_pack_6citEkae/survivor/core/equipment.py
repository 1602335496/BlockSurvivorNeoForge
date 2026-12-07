# -*- coding: utf-8 -*-
"""Equipment effects shared by the shop and combat simulation."""
import math

from . import attributes, structures, tables


def ignite(game, target, source, ticks, damage):
    if game.stats.rules.get("burning_stacks"):
        key = source if source is not None else "environment"
        target.burn_sources[key] = (ticks, max(1, damage))
        target.burn_left = max(row[0] for row in target.burn_sources.values())
        target.burn_damage = sum(row[1] for row in target.burn_sources.values())
    elif damage >= target.burn_damage or not target.burn_left:
        target.burn_left, target.burn_damage = ticks, max(1, damage)


def blast(game, x, y, base, radius):
    game.sound_events.add("blast")
    damage = max(1, base * (1 + (game.stat("explosion_damage") + game.stat("stat_percent_damage")) / 100.0))
    radius *= max(0, 1 + game.stat("explosion_size") / 100.0)
    game.impacts.append((x, y, game.elapsed, False, "rocket", radius))
    game.blast_hits(x, y, damage, radius)


def projectile(game, x, y, angle, damage):
    from .engine import Bullet
    bullet = Bullet()
    bullet.x, bullet.y, bullet.dmg = x, y, max(1, damage)
    bullet.vx, bullet.vy = 850 * math.cos(angle), 850 * math.sin(angle)
    bullet.life, bullet.weapon_id, bullet.ico = .75, "weapon_pistol", "arrow"
    game.bullets.append(bullet)
    return bullet


def choose_arrow(game):
    keys = ("stat_melee_damage", "stat_ranged_damage", "stat_elemental_damage", "stat_engineering")
    weights = [max(1, 1 + game.stat(key)) for key in keys]
    roll = game.rng.random() * sum(weights)
    for key, weight in zip(keys, weights):
        roll -= weight
        if roll < 0:
            return key
    return keys[-1]


def hit_effects(game, enemy, weapon, damage, arrow_stat):
    rec = weapon.rec()
    events = rec.get("events", {})
    spec = rec.get("secondary_shot")
    if spec:
        count, base, stat, ratio, bounces = spec
        target = game._nearest_enemy(enemy.x, enemy.y, enemy)
        aim = math.atan2(target.y-enemy.y, target.x-enemy.x) if target else game.rng.random()*2*math.pi
        for i in range(count):
            amount = (base + ratio * game.stat(stat)) * (1 + game.stat("stat_percent_damage") / 100.0)
            shot = projectile(game, enemy.x, enemy.y, aim + i * 2*math.pi/count, amount)
            shot.hit_targets, shot.bounce = {enemy}, bounces
            shot.slow_area = weapon.wid == "weapon_thunder_sword"
    for _, _, rule in events.get("effect_explode_melee", ()):
        if game.rng.random() < rule["chance"]:
            splash(game, enemy, damage, 80)
    if "fire_puddle_on_hit" in events:
        ticks, base, ratio = rec["burn"]
        game.fire_pools.append((enemy.x, enemy.y, game.elapsed + 2.5 + .5 * weapon.lvl,
                                ticks, max(1, base + ratio * game.stat("stat_elemental_damage"))))
    if "EFFECT_WEAPON_SLOW_ON_HIT" in events:
        enemy.slow_percent = min(90, max(0, game.stat("stat_engineering")))
        enemy.slow_until = game.elapsed + 2
    if arrow_stat == "stat_melee_damage":
        _, slow, rule = events["EFFECT_CARBON_BOW_MELEE"][0]
        enemy.slow_percent, enemy.slow_until = slow, game.elapsed + rule["duration"]
    elif arrow_stat == "stat_engineering":
        if game.rng.random()*100 < events["EFFECT_CARBON_BOW_ENGINEERING"][0][1]:
            game.mines.append((enemy.x, enemy.y, max(1, 10 + game.stat("stat_engineering"))))


def splash(game, target, damage, radius):
    radius *= max(0, 1 + game.stat("explosion_size") / 100.0)
    game.sound_events.add("blast")
    game.impacts.append((target.x, target.y, game.elapsed, False, "rocket", radius))
    game.blast_hits(target.x, target.y, damage, radius, skip=target)


def start_wave(game):
    game.dig_sites, game.fire_trail, game.fire_pools, game.sticky_hits = [], [], [], []
    game.slow_until = 0
    game.low_hp_activations = set()
    for _, value, _ in game.equipment_events.get("gain_random_primary_stats_on_go_to_next_wave", ()):
        for _ in range(value):
            temporary(game, game.rng.choice(attributes.PRIMARY)[0], 1)
    elite_chance = game.stat("extra_elite_next_wave_chance")
    if elite_chance and game.rng.random() * 100 < elite_chance:
        elites = [eid for eid, row in tables.ENEMIES.items() if row[13] and not row[14]]
        if elites:
            game.spawn_enemy(game.rng.choice(sorted(elites)), edge=True)
    for _, count, rule in game.equipment_events.get("dig_sites_every_x_waves", ()):
        if game.wave % rule["value2"] == 0:
            for _ in range(count):
                game.dig_sites.append([game.rng.uniform(90, game.map_w-90), game.rng.uniform(90, game.map_h-90), game.rng.uniform(5, 6)])


def killed(game, enemy):
    if enemy.neutral:
        if game.stat("tree_turrets"):
            game.turrets.append(structures.Structure(
                enemy.x, enemy.y, structures.STRUCTURES["item_turret"], .05))
        return
    if enemy.burn_left or enemy.burn_damage:
        for index, (key, threshold, rule) in enumerate(game.equipment_events.get("gain_stat_for_killed_enemies_while_burning", ())):
            mark = ("burning_kills", index)
            kills = game.equipment_timers.get(mark, 0) + 1
            game.equipment_timers[mark] = kills
            if kills % threshold == 0 and kills <= threshold * 4:
                game.stats.bump(key, rule["value2"])
    for _, _, rule in game.equipment_events.get("explode_on_death", ()):
        if game.rng.random() < rule["chance"]:
            blast(game, enemy.x, enemy.y, 10 + .5 * game.stat("stat_melee_damage"), 90)
    for _, count, _ in game.equipment_events.get("projectiles_on_death", ()):
        target = game._nearest_enemy(enemy.x, enemy.y)
        angle = math.atan2(target.y-enemy.y, target.x-enemy.x) if target else game.rng.random() * 2 * math.pi
        for _ in range(count):
            projectile(game, enemy.x, enemy.y, angle, 1 + game.stat("stat_ranged_damage"))


def hurt(game):
    for _, count, rule in game.equipment_events.get("spines_on_hit", ()):
        if game.rng.random() < rule["chance"]:
            for i in range(count):
                projectile(game, game.px, game.py, 2 * math.pi * i / count, 5 + 1.5 * game.stat("stat_armor"))


def periodic(game, key, interval, dt):
    elapsed = game.equipment_timers.get(key, 0) + dt
    ticks = int((elapsed + 1e-9) / interval)
    game.equipment_timers[key] = elapsed - ticks * interval
    return ticks


def temporary(game, key, amount):
    game.stats.temp[key] = game.stats.temp.get(key, 0) + amount


def timed_stats(game, event):
    for index, (key, value, rule) in enumerate(game.equipment_events.get(event, ())):
        marker = (event, index)
        if marker not in game.timed_stats:
            temporary(game, key, value)
        game.timed_stats[marker] = (game.elapsed + rule["value2"], key, value)


def tick(game, dt):
    for marker, (end, key, value) in list(game.timed_stats.items()):
        if game.elapsed >= end:
            temporary(game, key, -value)
            del game.timed_stats[marker]
    for index, (key, value, rule) in enumerate(game.equipment_events.get("temp_stats_per_interval", ())):
        count = periodic(game, ("interval", index), rule["interval"], dt)
        if count:
            temporary(game, key, count * value)
            if rule["reset_on_hit"]:
                game.interval_gains[key] = game.interval_gains.get(key, 0) + count * value
    interval = game.stats.rules.get("knockback_aura", 0)
    if interval and periodic(game, "knockback_aura", interval, dt):
        for enemy in game.enemies:
            dx, dy = enemy.x-game.px, enemy.y-game.py
            dist = math.hypot(dx, dy)
            if 0 < dist < 225 and not enemy.neutral:
                push = 110 * (1 - min(1, enemy.kb_res)) / dist
                enemy.x = min(game.map_w-16, max(16, enemy.x + dx*push))
                enemy.y = min(game.map_h-16, max(16, enemy.y + dy*push))
    if 0 < game.hp < .4 * game.max_hp:
        for event in ("slow_time_when_below_hp", "explode_when_below_hp"):
            rules = game.equipment_events.get(event)
            if not rules or event in game.low_hp_activations:
                continue
            game.low_hp_activations.add(event)
            if event == "slow_time_when_below_hp":
                game.slow_until = game.elapsed + rules[0][2]["duration_secs"]
            else:
                stats = ("stat_melee_damage", "stat_ranged_damage", "stat_elemental_damage", "stat_engineering")
                blast(game, game.px, game.py, 100 + 5 * sum(game.stat(k) for k in stats), 220)
    for site in game.dig_sites[:]:
        if math.hypot(game.px-site[0], game.py-site[1]) <= 60:
            site[2] -= dt
            if site[2] <= 0:
                game.spawn_consumable(site[0], site[1], 2)
                game.dig_sites.remove(site)
    if game.sticky_hits:
        pending, game.sticky_hits = game.sticky_hits, []
        for deadline, target, shot, radius in pending:
            if deadline > game.elapsed:
                game.sticky_hits.append((deadline, target, shot, radius))
                continue
            if target in game.enemies:
                game.hit_enemy(target, shot.dmg, int(shot.crit), 1, shot.lifesteal, shot.knockback,
                               shot.weapon_id, weapon=shot.source_weapon)
            splash(game, target, shot.dmg, radius)
    if game.fire_pools:
        game.fire_pools = [pool for pool in game.fire_pools if pool[2] > game.elapsed]
        for x, y, _, ticks, damage in game.fire_pools:
            for enemy in game.enemies:
                if math.hypot(enemy.x-x, enemy.y-y) <= 62 + enemy.radius:
                    ignite(game, enemy, ("pool", x, y), ticks, damage)
    if game.equipment_events.get("fire_trail"):
        if periodic(game, "fire_trail", .25, dt):
            game.fire_trail.append((game.px, game.py, game.elapsed + 2))
        game.fire_trail = [point for point in game.fire_trail if point[2] > game.elapsed]
        for enemy in game.enemies:
            if any(abs(x-enemy.x) <= 40 and abs(y-enemy.y) <= 40 for x, y, _ in game.fire_trail):
                ignite(game, enemy, "fire_trail", 5, 3 + game.stat("stat_elemental_damage"))
    eyes = game.equipment_events.get("alien_eyes", ())
    if eyes and periodic(game, "eyes", 3, dt):
        from .engine import Bullet
        count = sum(value for _, value, _ in eyes)
        for i in range(count):
            angle = 2 * math.pi * i / count
            bullet = Bullet()
            bullet.x, bullet.y = game.px, game.py
            bullet.vx, bullet.vy = 600 * math.cos(angle), 600 * math.sin(angle)
            bullet.dmg = max(1, (6 + game.max_hp * 0.5) * (1 + game.stat("stat_percent_damage") / 100.0))
            bullet.life, bullet.ico = 1, "ender_eye"
            game.bullets.append(bullet)
    if game.scheduled_heal:
        for index in range(len(game.scheduled_heal) - 1, -1, -1):
            left, rate = game.scheduled_heal[index]
            game._heal(min(dt, left) * rate)
            if left <= dt:
                game.scheduled_heal.pop(index)
            else:
                game.scheduled_heal[index] = (left - dt, rate)


def chance_damage(game, event):
    for key, scale, rule in game.equipment_events.get(event, ()):
        if game.rng.random() * 100 < rule.get("chance", 100):
            game._random_stat_hit(1 + scale * game.stat(key) / 100.0)


def change_item(game, iid, replacement):
    """Replace one consumed copy without spending money or applying its effects twice."""
    pos = next((i for i, row in enumerate(game.items) if row[0] == iid), None)
    if pos is None:
        return False
    old = tables.ITEMS[iid]
    game.items.pop(pos)
    game.taken_items[iid] -= 1
    if not game.taken_items[iid]:
        del game.taken_items[iid]
    for key, value in old[4]:
        game.stats.bump(key, -value)
    for key, value, effect in old[5]:
        if effect == "equipment_rule":
            game.stats.add_rule(key, -value)
    game._add_item(replacement)
    return True


def on_buy(game, iid):
    if iid == "item_hourglass":
        game.wave = max(0, game.wave - 1)
        change_item(game, iid, "item_broken_hourglass")
    elif iid != "item_mirror" and game.taken_items.get("item_mirror") and game._add_item(iid):
        change_item(game, "item_mirror", "item_broken_mirror")


def on_shop_open(game):
    for key, value, _ in game.equipment_events.get("upgrade_random_weapon", ()):
        choices = [w for w in game.weapons if w.can_upgrade() and game._weapon_allowed(w.wid, w.lvl + 1, True)]
        if choices and not game.stat("lock_current_weapons"):
            weapon = game.rng.choice(choices)
            game._weapon_bonuses(weapon, -1)
            weapon.lvl += 1
            weapon.ico = weapon.rec()["ico"]
            game._weapon_bonuses(weapon, 1)
            game._update_loadout()
        else:
            game.stats.bump(key, value)


def swap_stats(game):
    positive = [(game.stat(key), key) for key, _, _ in attributes.PRIMARY if game.stat(key) > 0]
    if len(positive) >= 2:
        low, high = min(positive), max(positive)
        diff = high[0] - low[0]
        for key, change in ((low[1], diff), (high[1], -diff)):
            multiplier = game.stats.gain_multiplier(key)
            if multiplier:
                game.stats.bump(key, change / multiplier)


def damage_bonus(game, enemy, weapon, crit, damage):
    events = weapon.rec().get("events", {}) if weapon else {}
    health = 100.0 * enemy.hp / max(1, enemy.max_hp)
    for name in ("bonus_damage_against_targets_above_hp", "bonus_damage_against_targets_below_hp"):
        rules = tuple(events.get(name, ())) + game.item_hit_rules.get(name, ())
        for _, percent, rule in rules:
            threshold = rule.get("value2", 0)
            if (name.endswith("above_hp") and health > threshold) or (name.endswith("below_hp") and health < threshold):
                damage *= 1 + percent / 100.0
    effects = list(events.get("bonus_current_health_damage", ()))
    if crit:
        effects.extend(game.equipment_events.get("giant_crit_damage", ()))
    for _, percent, rule in effects:
        damage += enemy.hp * (rule["value2"] if enemy.elite or enemy.boss else percent) / 100.0
    return damage
