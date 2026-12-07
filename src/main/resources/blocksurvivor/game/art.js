// Generated from art.py by tools/compile_game.py
M["art"]=(function(){
var $math=M["math"];
var $tables=M["tables"];
var $MOB_DIR = "textures/survivor/mobs/";
var $ITEM_DIR = "textures/items/";
var $ZOMBIE_HEAD = plus($MOB_DIR,"zombie");
var $TINT = mapping([["elite",[1.0,0.86,0.86,1.0]],["boss",[0.95,0.75,1.0,1.0]],["flash",[1.0,0.62,0.54,1.0]],["normal",[1.0,1.0,1.0,1.0]]]);
var $BULLET_ICON = mapping([["arrow",plus($ITEM_DIR,"arrow")],["crit",plus($ITEM_DIR,"tipped_arrow_fireres")],["enemy",plus($ITEM_DIR,"fireball")]]);
var $GOLD_ICON = plus($ITEM_DIR,"emerald");
var $FRUIT_ICON = plus($ITEM_DIR,"apple");
var $BOX_ICON = "textures/blocks/chest_front";
var $PLAYER_ICON = plus($MOB_DIR,"steve");
var $MENU_FLOOR = "textures/survivor/floor";
var $ARENA_FLOOR = "textures/survivor/arena_floor";
var $CHARACTER_DIR = "textures/survivor/portraits/";
var $CHARACTER_DETAIL_DIR = "textures/survivor/portraits_large/";
var $BATTLE_DIR = "textures/survivor/battle/";
var $WEAPON_DIR = "textures/survivor/weapons/";
var $SURVIVOR_ITEM_DIR = "textures/survivor/items/";
var $DIRECTION_COUNT = 8;
var $WEAPON_DIRECTION_COUNT = 16;
var $GUN_WEAPONS = ($frozenset)(["weapon_pistol","weapon_revolver","weapon_medical_gun","weapon_taser","weapon_smg","weapon_shredder","weapon_chain_gun","weapon_minigun","weapon_sniper_gun","weapon_rail_gun","weapon_laser_gun","weapon_gatling_laser","weapon_double_barrel_shotgun","weapon_flamethrower","weapon_rocket_launcher","weapon_nuclear_launcher","weapon_obliterator","weapon_particle_accelerator","weapon_potato_thrower"]);
var $ARCANE_WEAPONS = ($frozenset)(["weapon_wand","weapon_icicle","weapon_taser","weapon_ghost_scepter","weapon_laser_gun","weapon_rail_gun","weapon_gatling_laser","weapon_particle_accelerator"]);
var $ITEM_TEXTURE_OVERRIDES = mapping([["chest",$BOX_ICON],["target","textures/blocks/target_top"],["torch",plus($WEAPON_DIR,"torch")]]);
var $mob_texture=function($eid){

if(truth((equal($eid,"tree")))){
return "textures/blocks/sapling_oak";
}
if(truth((function(v){return truth(v)?v:(!contains(($tables).ENEMIES,$eid));})((equal($eid,"baby_alien"))))){
return $ZOMBIE_HEAD;
}
return plus($MOB_DIR,$eid);
return null;
};
var $item_texture=function($ico){

if(truth((!truth($ico)))){
var $ico = "book_normal";
}
return method($ITEM_TEXTURE_OVERRIDES,"get",$ico,plus($ITEM_DIR,$ico));
return null;
};
var $survivor_item_texture=function($iid){

return plus($SURVIVOR_ITEM_DIR,slicePy($iid,($len)("item_"),null,null));
return null;
};
var $weapon_art_key=function($wid){

return slicePy($wid,($len)("weapon_"),null,null);
return null;
};
var $weapon_texture=function($wid){

return plus($WEAPON_DIR,($weapon_art_key)($wid));
return null;
};
var $weapon_level_frame=function($level){

return modulo("textures/survivor/weapon_frame%d",$level);
return null;
};
var $battle_player_texture=function($cid){

if(truth((equal($cid,"character_well_rounded")))){
return plus($BATTLE_DIR,"well_rounded");
}
return (truth($cid)?plus($CHARACTER_DIR,$cid):$PLAYER_ICON);
return null;
};
var $directional_texture=function($key,$angle){

return ($_directional_texture)($key,$angle,$DIRECTION_COUNT);
return null;
};
var $_directional_texture=function($key,$angle,$count){

var $step = (times(2.0,($math).pi) / $count);
var $index = modulo(($int)(($math.floor)(plus(($angle / $step),0.5))),$count);
return plus($BATTLE_DIR,modulo("%s_%d",[$key,$index]));
return null;
};
var $battle_weapon_texture=function($wid,$angle){

return ($_directional_texture)(plus("weapon_",($weapon_art_key)($wid)),$angle,$WEAPON_DIRECTION_COUNT);
return null;
};
var $ranged_style=function($wid){

if(truth((contains($ARCANE_WEAPONS,$wid)))){
return "arcane";
}
if(truth((contains($GUN_WEAPONS,$wid)))){
return "amber";
}
return "arrow";
return null;
};
var $starting_gear_texture=function($entry){

return (truth((equal(at($entry,0),"item")))?($survivor_item_texture)(at($entry,1)):($weapon_texture)(at($entry,1)));
return null;
};
return {"ARCANE_WEAPONS":$ARCANE_WEAPONS,
"ARENA_FLOOR":$ARENA_FLOOR,
"BATTLE_DIR":$BATTLE_DIR,
"BOX_ICON":$BOX_ICON,
"BULLET_ICON":$BULLET_ICON,
"CHARACTER_DETAIL_DIR":$CHARACTER_DETAIL_DIR,
"CHARACTER_DIR":$CHARACTER_DIR,
"DIRECTION_COUNT":$DIRECTION_COUNT,
"FRUIT_ICON":$FRUIT_ICON,
"GOLD_ICON":$GOLD_ICON,
"GUN_WEAPONS":$GUN_WEAPONS,
"ITEM_DIR":$ITEM_DIR,
"ITEM_TEXTURE_OVERRIDES":$ITEM_TEXTURE_OVERRIDES,
"MENU_FLOOR":$MENU_FLOOR,
"MOB_DIR":$MOB_DIR,
"PLAYER_ICON":$PLAYER_ICON,
"SURVIVOR_ITEM_DIR":$SURVIVOR_ITEM_DIR,
"TINT":$TINT,
"WEAPON_DIR":$WEAPON_DIR,
"WEAPON_DIRECTION_COUNT":$WEAPON_DIRECTION_COUNT,
"ZOMBIE_HEAD":$ZOMBIE_HEAD,
"_directional_texture":$_directional_texture,
"battle_player_texture":$battle_player_texture,
"battle_weapon_texture":$battle_weapon_texture,
"directional_texture":$directional_texture,
"item_texture":$item_texture,
"mob_texture":$mob_texture,
"ranged_style":$ranged_style,
"starting_gear_texture":$starting_gear_texture,
"survivor_item_texture":$survivor_item_texture,
"tables":$tables,
"weapon_art_key":$weapon_art_key,
"weapon_level_frame":$weapon_level_frame,
"weapon_texture":$weapon_texture};
}());
