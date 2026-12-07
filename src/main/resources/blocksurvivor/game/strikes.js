// Generated from strikes.py by tools/compile_game.py
M["strikes"]=(function(){
var $math=M["math"];
var $tables=M["tables"];
var $ORBIT_SLOTS = 24;
var $weapon_mount=function($index,$count){

if(truth((equal($count,1)))){
return [37.5,-4.0,-0.15];
}
var $angle = (times(times(2,($math).pi),$index) / $count);
var $radius = ($max)(42.0,times(5.3,$count));
return [times(($math.cos)($angle),$radius),times(($math.sin)($angle),$radius),$angle];
return null;
};
var $_ids=function($names){

return (function(){var out=[];for (var _v1=iter(method($names,"split")), _v2=0; _v2<_v1.length; _v2++) {
var $name = _v1[_v2];
out.push(plus("weapon_",$name));
} return out;}());
return null;
};
var $FAMILIES = mapping([["weapon","jab"]]);
for (var _v5=iter([["jab","fist hand claw cestus flaming_brass_knuckles power_fist"],["slam","hammer plasma_sledgehammer meat_tenderizer rock flail brick war_hammer mace anchor"],["sweep","sword hatchet ghost_axe chopper scythe light_saber thunder_sword excalibur bloody_vorpal whip sickle chainsaw captains_sword"],["scatter","double_barrel_shotgun combat_shotgun blunderbuss"],["ember","fireball flamethrower molotov wand"],["frost","icicle"],["arcane","taser rail_gun laser_gun gatling_laser particle_accelerator ghost_scepter pan_flute flute"],["throw","shuriken boomerang sticky_grenade"],["stone","slingshot potato_thrower"],["rocket","rocket_launcher nuclear_launcher obliterator"],["arrow","blowgun carbon_bow crossbow harpoon_gun javelin"]]), _v6=0; _v6<_v5.length; _v6++) {
var _v7=_v5[_v6]; var $family = _v7[0]; var $names = _v7[1];
method($FAMILIES,"update",(function(){var out=[];for (var _v3=iter(($_ids)($names)), _v4=0; _v4<_v3.length; _v4++) {
var $wid = _v3[_v4];
out.push([$wid,$family]);
} return out;}()));
}
var $family=function($wid){

if(truth((contains($FAMILIES,$wid)))){
return at($FAMILIES,$wid);
}
var $data = method(($tables).WEAPONS,"get",$wid);
if(truth((function(v){return truth(v)?(!truth(at($data,1))):v;})($data))){
var $first = at(at($data,2),($min)(at($data,2)));
return (truth(method($first,"get","atk"))?"sweep":"thrust");
}
return "amber";
return null;
};
var $MELEE_TIMING = mapping([["jab",[0.048,0.14]],["thrust",[0.085,0.19]],["sweep",[0.1,0.23]],["slam",[0.16,0.28]]]);
var $SLAM_RADIUS = 64.0;
var $BLAST_RADIUS = mapping([["weapon_rocket_launcher",66.0],["weapon_nuclear_launcher",90.0],["weapon_grenade_launcher",66.0],["weapon_sticky_grenade",52.0]]);
return {"BLAST_RADIUS":$BLAST_RADIUS,
"FAMILIES":$FAMILIES,
"MELEE_TIMING":$MELEE_TIMING,
"ORBIT_SLOTS":$ORBIT_SLOTS,
"SLAM_RADIUS":$SLAM_RADIUS,
"_ids":$_ids,
"family":$family,
"tables":$tables,
"weapon_mount":$weapon_mount};
}());
