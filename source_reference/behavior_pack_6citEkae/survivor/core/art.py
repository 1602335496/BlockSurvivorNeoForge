# -*- coding: utf-8 -*-
"""敌人 / 图标对应的 Minecraft 贴图路径（运行时用）。"""

import math

from survivor.core import tables

MOB_DIR = "textures/survivor/mobs/"
ITEM_DIR = "textures/items/"

ZOMBIE_HEAD = MOB_DIR + "zombie"

# 精英 / BOSS 的染色（SetSpriteColor 用 0-1 浮点）
TINT = {
    "elite": (1.0, 0.86, 0.86, 1.0),
    "boss": (0.95, 0.75, 1.0, 1.0),
    "flash": (1.0, 0.62, 0.54, 1.0),
    "normal": (1.0, 1.0, 1.0, 1.0),
}

BULLET_ICON = {
    "arrow": ITEM_DIR + "arrow",
    "crit": ITEM_DIR + "tipped_arrow_fireres",
    "enemy": ITEM_DIR + "fireball",
}
GOLD_ICON = ITEM_DIR + "emerald"
FRUIT_ICON = ITEM_DIR + "apple"
BOX_ICON = "textures/blocks/chest_front"
PLAYER_ICON = MOB_DIR + "steve"
MENU_FLOOR = "textures/survivor/floor"
ARENA_FLOOR = "textures/survivor/arena_floor"
CHARACTER_DIR = "textures/survivor/portraits/"
CHARACTER_DETAIL_DIR = "textures/survivor/portraits_large/"
BATTLE_DIR = "textures/survivor/battle/"
WEAPON_DIR = "textures/survivor/weapons/"
SURVIVOR_ITEM_DIR = "textures/survivor/items/"
DIRECTION_COUNT = 8
WEAPON_DIRECTION_COUNT = 16

GUN_WEAPONS = frozenset((
    "weapon_pistol", "weapon_revolver", "weapon_medical_gun", "weapon_taser",
    "weapon_smg", "weapon_shredder", "weapon_chain_gun",
    "weapon_minigun", "weapon_sniper_gun", "weapon_rail_gun",
    "weapon_laser_gun", "weapon_gatling_laser",
    "weapon_double_barrel_shotgun", "weapon_flamethrower", "weapon_rocket_launcher",
    "weapon_nuclear_launcher", "weapon_obliterator", "weapon_particle_accelerator",
    "weapon_potato_thrower",
))

ARCANE_WEAPONS = frozenset(("weapon_wand", "weapon_icicle", "weapon_taser",
                            "weapon_ghost_scepter", "weapon_laser_gun",
                            "weapon_rail_gun", "weapon_gatling_laser",
                            "weapon_particle_accelerator"))

ITEM_TEXTURE_OVERRIDES = {
    "chest": BOX_ICON,
    "target": "textures/blocks/target_top",
    "torch": WEAPON_DIR + "torch",
}


def mob_texture(eid):
    if eid == "tree":
        return "textures/blocks/sapling_oak"
    if eid == "baby_alien" or eid not in tables.ENEMIES:
        return ZOMBIE_HEAD
    return MOB_DIR + eid


def item_texture(ico):
    if not ico:
        ico = "book_normal"
    return ITEM_TEXTURE_OVERRIDES.get(ico, ITEM_DIR + ico)


def survivor_item_texture(iid):
    return SURVIVOR_ITEM_DIR + iid[len("item_"):]


def weapon_art_key(wid):
    return wid[len("weapon_"):]


def weapon_texture(wid):
    return WEAPON_DIR + weapon_art_key(wid)


def weapon_level_frame(level):
    return "textures/survivor/weapon_frame%d" % level


def battle_player_texture(cid):
    if cid == "character_well_rounded":
        return BATTLE_DIR + "well_rounded"
    return CHARACTER_DIR + cid if cid else PLAYER_ICON


def directional_texture(key, angle):
    return _directional_texture(key, angle, DIRECTION_COUNT)


def _directional_texture(key, angle, count):
    step = 2.0 * math.pi / count
    index = int(math.floor(angle / step + 0.5)) % count
    return BATTLE_DIR + "%s_%d" % (key, index)


def battle_weapon_texture(wid, angle):
    return _directional_texture("weapon_" + weapon_art_key(wid), angle, WEAPON_DIRECTION_COUNT)


def ranged_style(wid):
    if wid in ARCANE_WEAPONS:
        return "arcane"
    if wid in GUN_WEAPONS:
        return "amber"
    return "arrow"


def starting_gear_texture(entry):
    return survivor_item_texture(entry[1]) if entry[0] == "item" else weapon_texture(entry[1])
