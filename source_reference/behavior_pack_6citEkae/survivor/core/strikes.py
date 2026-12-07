# -*- coding: utf-8 -*-
"""Attack families used by both combat resolution and the screen-space poses."""
import math

from . import tables


# World-space mount centers, shared by firing and drawing.
ORBIT_SLOTS = 24


def weapon_mount(index, count):
    if count == 1:
        return 37.5, -4.0, -0.15
    angle = 2 * math.pi * index / count
    radius = max(42.0, 5.3 * count)
    return math.cos(angle) * radius, math.sin(angle) * radius, angle


def _ids(names):
    return ["weapon_" + name for name in names.split()]


FAMILIES = {"weapon": "jab"}
for family, names in (
        ("jab", "fist hand claw cestus flaming_brass_knuckles power_fist"),
        ("slam", "hammer plasma_sledgehammer meat_tenderizer rock flail brick war_hammer mace anchor"),
        ("sweep", "sword hatchet ghost_axe chopper scythe light_saber thunder_sword excalibur bloody_vorpal whip sickle chainsaw captains_sword"),
        ("scatter", "double_barrel_shotgun combat_shotgun blunderbuss"),
        ("ember", "fireball flamethrower molotov wand"),
        ("frost", "icicle"),
        ("arcane", "taser rail_gun laser_gun gatling_laser particle_accelerator ghost_scepter pan_flute flute"),
        ("throw", "shuriken boomerang sticky_grenade"),
        ("stone", "slingshot potato_thrower"),
        ("rocket", "rocket_launcher nuclear_launcher obliterator"),
        ("arrow", "blowgun carbon_bow crossbow harpoon_gun javelin")):
    FAMILIES.update((wid, family) for wid in _ids(names))


def family(wid):
    if wid in FAMILIES:
        return FAMILIES[wid]
    data = tables.WEAPONS.get(wid)
    if data and not data[1]:
        first = data[2][min(data[2])]
        return "sweep" if first.get("atk") else "thrust"
    return "amber"


# Seconds of preparation and follow-through at normal attack speed.
MELEE_TIMING = {"jab": (0.048, 0.14), "thrust": (0.085, 0.19),
                "sweep": (0.10, 0.23), "slam": (0.16, 0.28)}
SLAM_RADIUS = 64.0

BLAST_RADIUS = {"weapon_rocket_launcher": 66.0, "weapon_nuclear_launcher": 90.0,
                "weapon_grenade_launcher": 66.0, "weapon_sticky_grenade": 52.0}
