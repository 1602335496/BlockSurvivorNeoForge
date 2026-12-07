// Generated from structures.py by tools/compile_game.py
M["structures"]=(function(){
var $math=M["math"];
var $STRUCTURES=M["weapon_data"].STRUCTURES;
var $TURRET_SPAWN_SIGMA = 0.15;
var $Structure=pyClass($object);
$Structure.prototype.__init__=(function(_d0){return function($x,$y,$spec,$cooldown){
var $self=this;
if ($cooldown === undefined) $cooldown = _d0;
var _v1=[$x,$y]; $self.x = _v1[0]; $self.y = _v1[1];
$self.spec = $spec;
$self.cooldown = (truth(($cooldown === null))?($max)(0,at($spec,"spawn")):$cooldown);
var _v2=0.0; $self.angle = _v2; $self.action_angle = _v2;
$self.action_at = -1.0;
return null;
};})(null);
$Structure.prototype.act=function($elapsed,$angle){
var $self=this;
var _v3=[$elapsed,$angle]; $self.action_at = _v3[0]; $self.action_angle = _v3[1];
return null;
};
var $_wave_positions=function($game,$plans){

var $count = ($len)($plans);
if(truth((!truth($count)))){
return [];
}
var $margin = ($min)(32.0,(($game).map_w / 4.0),(($game).map_h / 4.0));
var _v4=[(($game).map_w - times(2,$margin)),(($game).map_h - times(2,$margin))]; var $width = _v4[0]; var $height = _v4[1];
var _v5=[($max)(5,($int)(($width / 300))),($max)(4,($int)(($height / 300)))]; var $cols = _v5[0]; var $rows = _v5[1];
while(truth((compare(times($cols,$rows),$count) < 0))){
if(truth((compare(($width / $cols),($height / $rows)) >= 0))){
var $cols = plus($cols,1);
} else {
var $rows = plus($rows,1);
}
}
var _v6=[($width / $cols),($height / $rows)]; var $cell_w = _v6[0]; var $cell_h = _v6[1];
var $sites = (function(){var out=[];for (var _v9=iter(($range)($cols)), _v10=0; _v10<_v9.length; _v10++) {
var $col = _v9[_v10];
for (var _v7=iter(($range)($rows)), _v8=0; _v8<_v7.length; _v8++) {
var $row = _v7[_v8];
out.push([plus($margin,times(plus($col,(($game).rng.uniform)(0.25,0.75)),$cell_w)),plus($margin,times(plus($row,(($game).rng.uniform)(0.25,0.75)),$cell_h))]);
}
} return out;}());
(($game).rng.shuffle)($sites);
var $turret_slots = (function(){var out=[];for (var _v11=iter(($enumerate)($plans)), _v12=0; _v12<_v11.length; _v12++) {
var _v13=_v11[_v12]; var $i = _v13[0]; var $spec = _v13[1];
if(truth((function(v){return truth(v)?v:(equal(at($spec,"type"),"tyler"));})(method(at($spec,"type"),"startswith","turret")))){out.push($i);}
} return out;}());
var $positions = times([null],$count);
var $grouped = (function(v){return truth(v)?($game.stat)("group_structures"):v;})((compare($count,1) > 0));
for (var _v14=iter($turret_slots), _v15=0; _v15<_v14.length; _v15++) {
var $index = _v14[_v15];
var $x = (($game).rng.gauss)(times(($game).map_w,0.5),times($width,$TURRET_SPAWN_SIGMA));
var $y = (($game).rng.gauss)(times(($game).map_h,0.5),times($height,$TURRET_SPAWN_SIGMA));
var $site = ($min)($sites,{"key":function($p){

return plus(Math.pow((at($p,0) - $x),2),Math.pow((at($p,1) - $y),2));
return null;
}});
put($positions,$index,$site);
method($sites,"remove",$site);
if(truth($grouped)){
break;
}
}
if(truth($grouped)){
var _v16=(truth($turret_slots)?at($positions,at($turret_slots,0)):at($sites,-1)); var $anchor_x = _v16[0]; var $anchor_y = _v16[1];
method($sites,"sort",{"key":function($p){

return plus(Math.pow((at($p,0) - $anchor_x),2),Math.pow((at($p,1) - $anchor_y),2));
return null;
},"reverse":true});
}
for (var _v17=iter(($enumerate)($positions)), _v18=0; _v18<_v17.length; _v18++) {
var _v19=_v17[_v18]; var $index = _v19[0]; var $site = _v19[1];
if(truth(($site === null))){
put($positions,$index,method($sites,"pop"));
}
}
return $positions;
return null;
};
var $deploy=function($game){

var $sources = (function(){var out=[];for (var _v20=iter(attr($game,"items")), _v21=0; _v21<_v20.length; _v21++) {
var _v22=_v20[_v21]; var $iid = _v22[0]; var $_ = _v22[1];
out.push($iid);
} return out;}());
method($sources,"extend",(function(){var out=[];for (var _v23=iter(($game).weapons), _v24=0; _v24<_v23.length; _v24++) {
var $w = _v23[_v24];
out.push(modulo("%s_%d",[($w).wid,($w).lvl]));
} return out;}()));
var $plans = (function(){var out=[];for (var _v25=iter($sources), _v26=0; _v26<_v25.length; _v26++) {
var $key = _v25[_v26];
if(truth((contains($STRUCTURES,$key)))){out.push(at($STRUCTURES,$key));}
} return out;}());
var _v27=[[],[],[]]; $game.gardens = _v27[0]; $game.turrets = _v27[1]; $game.mines = _v27[2];
for (var _v28=iter(($zip)($plans,($_wave_positions)($game,$plans))), _v29=0; _v29<_v28.length; _v29++) {
var _v30=_v28[_v29]; var $spec = _v30[0]; var _v31=_v30[1]; var $x = _v31[0]; var $y = _v31[1];
var $structure = ($Structure)($x,$y,$spec);
method(($game).turrets,"append",$structure);
if(truth((equal(at($spec,"type"),"garden")))){
method(($game).gardens,"append",[$x,$y]);
$structure.cooldown = (at($spec,"cooldown") / 60.0);
}
}
return null;
};
var $fire=function($game,$x,$y,$angle,$damage,$reach,$spec){

var $Bullet=M["engine"].Bullet;
var $bullet = ($Bullet)();
var $speed = ($max)(1,method($spec,"get","projectile_speed",1000));
var _v32=[$x,$y]; var _v33=_v32; $bullet.x = _v33[0]; $bullet.y = _v33[1]; $bullet.origin = _v32;
var _v34=[times($speed,($math.cos)($angle)),times($speed,($math.sin)($angle))]; $bullet.vx = _v34[0]; $bullet.vy = _v34[1];
var _v35=[($reach / $speed),$damage]; $bullet.life = _v35[0]; $bullet.dmg = _v35[1];
var _v36=[method($spec,"get","piercing",0),$spec]; $bullet.pierce = _v36[0]; $bullet.construct = _v36[1];
$bullet.ico = "arrow";
$bullet.weapon_id = (truth((equal(at($spec,"type"),"turret_rocket")))?"weapon_rocket_launcher":"weapon_pistol");
$bullet.crit = (function(v){return truth(v)?(compare(times((($game).rng.random)(),100),($game.stat)("stat_crit_chance")) < 0):v;})((compare(($game.stat)("structures_can_crit"),0) > 0));
if(truth(($bullet).crit)){
$bullet.dmg = times(($bullet).dmg,2);
}
method(($game).bullets,"append",$bullet);
return null;
};
var $update=function($game,$dt){

var $speed = ($max)(0.1,plus(1,(($game.stat)("structure_attack_speed") / 100.0)));
for (var _v43=iter(($game).turrets), _v44=0; _v44<_v43.length; _v44++) {
var $turret = _v43[_v44];
var _v37=[($turret).x,($turret).y,($turret).spec]; var $x = _v37[0]; var $y = _v37[1]; var $spec = _v37[2];
var $kind = at($spec,"type");
var $reach = ($max)(25,plus(at($spec,"max_range"),($game.stat)("structure_range")));
var $radial = (contains(["tyler","dart_trap"],$kind));
if(truth((equal($kind,"turret_healing")))){
var $target = [($game).px,($game).py];
} else {
if(truth((function(v){return truth(v)?v:(contains(["garden","landmines"],$kind));})($radial))){
var $target = null;
} else {
var $enemy = ($game._nearest_enemy)($x,$y);
var $target = (truth(($enemy !== null))?[($enemy).x,($enemy).y]:null);
}
}
var $aim = null;
if(truth((function(v){return truth(v)?(compare(($math.hypot)((at($target,0) - $x),(at($target,1) - $y)),$reach) <= 0):v;})(($target !== null)))){
var $aim = ($math.atan2)((at($target,1) - $y),(at($target,0) - $x));
var $turn = (modulo(plus(($aim - ($turret).angle),($math).pi),times(2,($math).pi)) - ($math).pi);
$turret.angle = plus(($turret).angle,($max)(times(-10,$dt),($min)(times(10,$dt),$turn)));
}
$turret.cooldown = (($turret).cooldown - times($dt,$speed));
if(truth((compare(($turret).cooldown,0) > 0))){
continue;
}
var $damage = ($max)(1,plus(at($spec,"damage"),($sum)((function(){var out=[];for (var _v38=iter(at($spec,"scaling_stats")), _v39=0; _v39<_v38.length; _v39++) {
var _v40=_v38[_v39]; var $k = _v40[0]; var $n = _v40[1];
out.push(times(($game.stat)($k),$n));
} return out;}()))));
$turret.cooldown = ($max)(0.05,(at($spec,"cooldown") / 60.0));
if(truth((equal($kind,"garden")))){
($game.spawn_consumable)($x,$y,1);
($turret.act)(($game).elapsed,0.0);
} else {
if(truth((equal($kind,"landmines")))){
$turret.cooldown = at($spec,"spawn");
method(($game).mines,"append",[($game).px,($game).py,$damage]);
} else {
if(truth((equal($kind,"turret_healing")))){
if(truth((function(v){return truth(v)?($game._heal)($damage):v;})(($aim !== null)))){
($turret.act)(($game).elapsed,$aim);
}
} else {
if(truth((function(v){return truth(v)?($aim === null):v;})((!truth($radial))))){
$turret.cooldown = 0.1;
continue;
}
if(truth((equal($kind,"dart_trap")))){
$turret.cooldown = at($spec,"spawn");
}
var $count = ($max)(1,at($spec,"nb_projectiles"));
var $aim = (truth($radial)?0.0:$aim);
$turret.angle = $aim;
($turret.act)(($game).elapsed,$aim);
for (var _v41=iter(($range)($count)), _v42=0; _v42<_v41.length; _v42++) {
var $i = _v41[_v42];
($fire)($game,$x,$y,plus($aim,(times(times(2,($math).pi),$i) / $count)),$damage,$reach,$spec);
}
}
}
}
}
for (var _v46=iter(slicePy(($game).mines,null,null,null)), _v47=0; _v47<_v46.length; _v47++) {
var $mine = _v46[_v47];
var _v45=$mine; var $x = _v45[0]; var $y = _v45[1]; var $damage = _v45[2];
var $target = ($game._nearest_enemy)($x,$y);
if(truth((function(v){return truth(v)?v:(compare(($math.hypot)((($target).x - $x),(($target).y - $y)),plus(45,($target).radius)) > 0);})(($target === null)))){
continue;
}
method(($game).mines,"remove",$mine);
var $radius = times(90,($max)(0,plus(1,(($game.stat)("explosion_size") / 100.0))));
($game.blast_hits)($x,$y,times($damage,plus(1,(($game.stat)("explosion_damage") / 100.0))),$radius,undefined,undefined,undefined,false);
method(($game).sound_events,"add","blast");
method(($game).impacts,"append",[$x,$y,($game).elapsed,false,"rocket",$radius]);
}
return null;
};
return {"STRUCTURES":$STRUCTURES,
"Structure":$Structure,
"TURRET_SPAWN_SIGMA":$TURRET_SPAWN_SIGMA,
"_wave_positions":$_wave_positions,
"deploy":$deploy,
"fire":$fire,
"update":$update};
}());
