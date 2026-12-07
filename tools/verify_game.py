# -*- coding: utf-8 -*-
"""Replay the same seeded inputs in the original Python 2 game and the JVM port's program."""
from __future__ import print_function
import glob
import json
import math
import os
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sys.path.insert(0, glob.glob('source_reference/behavior_pack_*')[0])
from survivor.core import engine as E, tables as T

def snapshot(g):
    return [g.wave, g.level, g.gold, g.kills, g.hp, g.xp, g.px, g.py,
            [(e.eid, e.x, e.y, e.hp) for e in g.enemies], len(g.golds)]

def scenario(role, weapon, steps, force_weapon=False, encounter=None):
    g = E.Game(123)
    g.start_run(role, None if force_weapon else weapon)
    if encounter:
        g.wave = encounter - 1
        g.next_wave()
        g.iframe = g.time_left + 1
    if force_weapon:
        g.weapons = []
        g._add_weapon(weapon, min(T.WEAPONS[weapon][2]))
        enemy = g.spawn_enemy('baby_alien')
        enemy.x, enemy.y, enemy.hp, enemy.max_hp = g.px + 48, g.py, 500, 500
    states = []
    for i in range(steps):
        g.move_x = 1 if i % 120 < 60 else -1
        g.step(1.0 / 30)
        if i % 30 == 29:
            states.append(snapshot(g))
    return dict(role=role, weapon=weapon, force=force_weapon, encounter=encounter, steps=steps, states=states)

def wave_transitions():
    # Exercise every settlement with enough materials to buy and reroll.
    # Combat snapshots in scenario() independently check simulation steps.
    g = E.Game(2026)
    g.start_run('character_well_rounded', 'weapon_fist')
    states = []
    def record():
        states.append([g.state, g.wave, g.cleared_wave, g.time_left, g.hp, g.gold,
                       g.level, g.xp, list(g.choices), [dict(s) for s in g.shop],
                       [(w.wid, w.lvl) for w in g.weapons], dict(g.taken_items)])
    for wave in range(1, 21):
        record()
        g.gain_xp(15)
        g.gold += 35
        g.end_wave()
        record()
        while g.state == 'levelup':
            g.choose_upgrade(0)
            record()
        if g.state == 'over':
            assert wave == 20 and g.enter_endless()
            record()
            while g.state == 'levelup':
                g.choose_upgrade(0)
                record()
        assert g.state == 'shop'
        g.toggle_lock(0)
        g.reroll()
        record()
        g.buy_shop(1)
        record()
        g.leave_shop()
    record()
    return states

def long_encounter(wave):
    # One-ulp differences in libm can grow after hundreds of crowd collisions.
    # Record trig calls so the verifier can test those library calls separately
    # from the subsequent game decisions, or compare the native paths directly.
    trace = []
    def traced(name, fn):
        def call(*args):
            result = fn(*args)
            trace.append([name, args, result])
            return result
        return call
    originals = {name: getattr(math, name) for name in ('sin', 'cos', 'atan2')}
    try:
        for name, fn in originals.items():
            setattr(math, name, traced(name, fn))
        case = scenario('character_ranger', 'weapon_pistol', 1860, encounter=wave)
    finally:
        for name, fn in originals.items():
            setattr(math, name, fn)
    case['trig'] = trace
    return case

def main():
    cases = [scenario('character_well_rounded', 'weapon_fist', 600)]
    for encounter in (5, 10, 15, 20):
        cases.append(long_encounter(encounter))
    for role in E.CHARACTER_ROSTER:
        g = E.Game(123)
        g.prepare_characters([role])
        weapons = g.start_weapon_options()
        cases.append(scenario(role, weapons[0] if weapons else None, 90))
    for weapon in sorted(T.WEAPONS):
        cases.append(scenario('character_well_rounded', weapon, 90, True))
    dest = os.path.join('build', 'parity-fixtures.json')
    if not os.path.exists('build'):
        os.makedirs('build')
    with open(dest, 'w') as out:
        json.dump(cases, out, separators=(',', ':'))
    transitions = os.path.join('build', 'wave-transition-fixtures.json')
    with open(transitions, 'w') as out:
        json.dump(wave_transitions(), out, separators=(',', ':'))
    subprocess.check_call(['node', 'tools/verify_game.js', dest, transitions] + sys.argv[1:])

if __name__ == '__main__':
    main()
