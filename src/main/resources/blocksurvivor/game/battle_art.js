// Generated from battle_art.py by tools/compile_game.py
M["battle_art"]=(function(){
var $math=M["math"];
var $art=M["art"];
var $engine=M["engine"];
var $pets=M["pets"];
var $strikes=M["strikes"];
var $layout=M["layout"];
var $WORLD_SCALE = (($layout).DESIGN_W / ($engine).VIEW_W);
var $DISPLAY_DELAY = 0.05;
var $CAMERA_RESPONSE = 0.065;
var $TURRET_STYLES = mapping([["turret","amber"],["turret_flame","ember"],["turret_laser","arcane"],["turret_rocket","rocket"],["turret_healing","heal"]]);
var $_sprite=(function(_d0,_d1){return function($texture,$x,$y,$width,$height,$alpha){
if ($height === undefined) $height = _d0;
if ($alpha === undefined) $alpha = _d1;
var $height = (truth(($height === null))?$width:$height);
return [$texture,[($x - ($width / 2)),($y - ($height / 2)),$width,$height],$alpha];
return null;
};})(null,1.0);
var $MotionSnapshot=pyClass($object);
$MotionSnapshot.prototype.__init__=function($g){
var $self=this;
$self.player = [($g).px,($g).py];
$self.camera = [($g).cam_x,($g).cam_y];
$self.elapsed = ($g).elapsed;
$self.turret_angles = (function(){var out=mapping([]);for (var _v1=iter(($g).turrets), _v2=0; _v2<_v1.length; _v2++) {
var $turret = _v1[_v2];
put(out,$turret,($turret).angle);
} return out;}());
$self.positions = (function(){var out=mapping([]);for (var _v5=iter([($g).enemies,($g).pets,slicePy(($g).bullets,null,($layout).BULLET_SLOTS,null),($g).golds,slicePy(($g).texts,null,($layout).DMG_SLOTS,null)]), _v6=0; _v6<_v5.length; _v6++) {
var $group = _v5[_v6];
for (var _v3=iter($group), _v4=0; _v4<_v3.length; _v4++) {
var $obj = _v3[_v4];
put(out,$obj,[($obj).x,($obj).y]);
}
} return out;}());
return null;
};
var $timed_view=function($g,$history,$latest_time,$now){

var $target = ($now - $DISPLAY_DELAY);
var _v7=[null,$latest_time]; var $end = _v7[0]; var $end_time = _v7[1];
for (var _v9=iter(($reversed)($history)), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $start_time = _v11[0]; var $start = _v11[1];
if(truth((function(v){return truth(v)?(compare($end_time,$start_time) > 0):v;})((compare($start_time,$target) <= 0)))){
var $blend = ($min)(1.0,(($target - $start_time) / ($end_time - $start_time)));
return ($BattleView)($g,$start,$blend,$end);
}
var _v8=[$start,$start_time]; var $end = _v8[0]; var $end_time = _v8[1];
}
return ($BattleView)($g,undefined,undefined,$end);
return null;
};
var $BattleView=pyClass($object);
$BattleView.prototype.__init__=(function(_d0,_d1,_d2){return function($g,$previous,$blend,$current){
var $self=this;
if ($previous === undefined) $previous = _d0;
if ($blend === undefined) $blend = _d1;
if ($current === undefined) $current = _d2;
$self.previous = $previous;
$self.current = $current;
$self.blend = $blend;
var _v12=(truth($current)?($current).camera:[($g).cam_x,($g).cam_y]); $self.cam_x = _v12[0]; $self.cam_y = _v12[1];
var _v13=(truth($current)?($current).player:[($g).px,($g).py]); var $px = _v13[0]; var $py = _v13[1];
$self.elapsed = (truth($current)?($current).elapsed:($g).elapsed);
if(truth(($previous !== null))){
var _v14=($self.between)(($previous).camera,($self).cam_x,($self).cam_y); $self.cam_x = _v14[0]; $self.cam_y = _v14[1];
var _v15=($self.between)(($previous).player,$px,$py); var $px = _v15[0]; var $py = _v15[1];
$self.elapsed = plus(($previous).elapsed,times((($self).elapsed - ($previous).elapsed),$blend));
}
$self.player_world = [$px,$py];
$self.player = ($self.screen)($px,$py);
return null;
};})(null,1.0,null);
$BattleView.prototype.follow_camera=function($previous,$dt){
var $self=this;
if(truth(($previous !== null))){
var $decay = ($math.exp)(((-($max)(0.0,$dt)) / $CAMERA_RESPONSE));
$self.cam_x = (($self).cam_x - ($self._camera_lag)((($self).cam_x - at($previous,0)),$decay,($engine).VIEW_W));
$self.cam_y = (($self).cam_y - ($self._camera_lag)((($self).cam_y - at($previous,1)),$decay,($engine).VIEW_H));
$self.player = invoke($self,"screen",[].concat(($self).player_world));
}
return [($self).cam_x,($self).cam_y];
return null;
};
$BattleView.prototype._camera_lag=function($distance,$decay,$extent){

var $lag = times($distance,$decay);
if(truth((compare(($abs)($lag),0.025) < 0))){
return 0.0;
}
var $limit = times($extent,0.12);
return ($max)((-$limit),($min)($limit,$lag));
return null;
};
$BattleView.prototype.between=function($start,$x,$y){
var $self=this;
return [plus(at($start,0),times(($x - at($start,0)),($self).blend)),plus(at($start,1),times(($y - at($start,1)),($self).blend))];
return null;
};
$BattleView.prototype.screen=function($x,$y){
var $self=this;
return [times(($x - ($self).cam_x),$WORLD_SCALE),times(($y - ($self).cam_y),$WORLD_SCALE)];
return null;
};
$BattleView.prototype.object_position=function($obj){
var $self=this;
var _v16=[($obj).x,($obj).y]; var $x = _v16[0]; var $y = _v16[1];
if(truth((($self).current !== null))){
var _v17=method((($self).current).positions,"get",$obj,[$x,$y]); var $x = _v17[0]; var $y = _v17[1];
}
if(truth((($self).previous !== null))){
var $start = method((($self).previous).positions,"get",$obj);
if(truth(($start !== null))){
var _v18=($self.between)($start,$x,$y); var $x = _v18[0]; var $y = _v18[1];
}
}
return ($self.screen)($x,$y);
return null;
};
$BattleView.prototype.turret_angle=function($turret){
var $self=this;
var $angle = (truth(($self).current)?method((($self).current).turret_angles,"get",$turret,($turret).angle):($turret).angle);
if(truth((($self).previous === null))){
return $angle;
}
var $start = method((($self).previous).turret_angles,"get",$turret,$angle);
var $turn = (modulo(plus(($angle - $start),($math).pi),times(2,($math).pi)) - ($math).pi);
return plus($start,times($turn,($self).blend));
return null;
};
var $combat_sprites=(function(_d0){return function($g,$view){
if ($view === undefined) $view = _d0;
var $view = (function(v){return truth(v)?v:($BattleView)($g);})($view);
var _v19=($view).player; var $px = _v19[0]; var $py = _v19[1];
var $weapons = slicePy(($g).weapons,null,($layout).BATTLE_WEAPON_SLOTS,null);
var $count = ($len)($weapons);
var $orbiting = (compare($count,1) > 0);
var $bob = (truth((compare(plus(($abs)(($g).move_x),($abs)(($g).move_y)),0.1) > 0))?times(($math.sin)(times(($view).elapsed,18)),2.3):0.0);
var _v20=[[],[],[]]; var $gear = _v20[0]; var $attacks = _v20[1]; var $impacts = _v20[2];
var _v21=[0.0,0.0]; var $lean_x = _v21[0]; var $lean_y = _v21[1];
for (var _v25=iter(($enumerate)($weapons)), _v26=0; _v26<_v25.length; _v26++) {
var _v27=_v25[_v26]; var $i = _v27[0]; var $weapon = _v27[1];
var $size = (truth((compare($count,6) > 0))?38:(truth($orbiting)?44:48));
var _v22=($strikes.weapon_mount)($i,$count); var $ox = _v22[0]; var $oy = _v22[1]; var $rest = _v22[2];
var _v23=[plus($px,times($ox,$WORLD_SCALE)),plus(plus($py,times($oy,$WORLD_SCALE)),$bob)]; var $x = _v23[0]; var $y = _v23[1];
var $aim = $rest;
var $age = (($view).elapsed - ($weapon).attack_at);
var $family = attr($weapon,"family");
var $melee = (contains(($strikes).MELEE_TIMING,$family));
var $duration = (truth($melee)?plus(($weapon).windup,at(at(($strikes).MELEE_TIMING,$family),1)):0.23);
if(truth((function(v){return truth(v)?(compare(0,$age) <= 0 && compare($age,$duration) < 0):v;})((compare(($weapon).attack_at,0) >= 0)))){
var $angle = ($weapon).attack_angle;
var _v24=[($math.cos)($angle),($math.sin)($angle)]; var $ux = _v24[0]; var $uy = _v24[1];
var $side = (truth(modulo(plus($i,($weapon).shots),2))?1:-1);
if(truth($melee)){
var $prep = ($min)(1.0,($age / ($max)(0.001,($weapon).windup)));
var $after = ($max)(0.0,(($age - ($weapon).windup) / ($duration - ($weapon).windup)));
var $back = ($max)(0.0,(($after - 0.22) / 0.78));
var $recovery = (1.0 - times(times($back,$back),(3.0 - times(2.0,$back))));
var $blend = times($prep,$recovery);
var $reach = ($max)(9.0,(times(($weapon).attack_distance,$WORLD_SCALE) - 12.0));
var $launch = ($max)(0.0,(($prep - 0.48) / 0.52));
var $launch = times(times($launch,$launch),(3 - times(2,$launch)));
var $extension = plus((13.0 - times(12,($math.sin)(times(($math).pi,$prep)))),times(($reach - 13),$launch));
var $angle_offset = 0.0;
var $lift = 0.0;
if(truth((equal($family,"jab")))){
var $extension = $reach;
if(truth($orbiting)){
var $side = (truth(modulo($i,2))?1:-1);
}
} else {
if(truth((equal($family,"sweep")))){
var $angle_offset = times($side,plus(times(-1.38,(1 - $launch)),times(1.35,($min)(1,times($after,2.6)))));
} else {
if(truth((equal($family,"slam")))){
var $lift = times(-38,($math.sin)(times(($math).pi,$prep)));
var $angle_offset = times(times($side,(1 - $launch)),1.4);
}
}
}
var $lane = times($side,(truth((equal($family,"jab")))?9:4));
var $strike = plus($angle,$angle_offset);
var $tx = (plus($x,times(($math.cos)($strike),$extension)) - times($uy,$lane));
var $ty = plus(plus(plus($y,times(($math.sin)($strike),$extension)),times($ux,$lane)),$lift);
if(truth((function(v){return truth(v)?(compare($after,0.85) < 0):v;})((compare($age,($weapon).windup) >= 0)))){
var $alpha = Math.pow((1.0 - ($after / 0.85)),0.65);
if(truth((equal($family,"slam")))){
var $phase = ($min)(2,($int)(times($after,5)));
var $ring = plus(($art).BATTLE_DIR,modulo("hit_slam_%d",$phase));
var $sprite = ($_sprite)($ring,plus($x,times(times($ux,($weapon).attack_distance),$WORLD_SCALE)),plus($y,times(times($uy,($weapon).attack_distance),$WORLD_SCALE)),times(times(2.3,($strikes).SLAM_RADIUS),$WORLD_SCALE),undefined,$alpha);
} else {
var $effect = (truth((equal($family,"sweep")))?"sweep":plus("release_",$family));
var $sprite = ($_sprite)(($art.directional_texture)($effect,$strike),$tx,$ty,(truth((equal($family,"sweep")))?76:57),undefined,$alpha);
}
method($attacks,"append",[$age,$sprite]);
}
var $force = times(times((1 - $after),$launch),(truth((equal($family,"slam")))?4:2));
} else {
var $after = ($age / $duration);
var $blend = (1 - times(times($after,$after),(3.0 - times(2.0,$after))));
var $kick = Math.pow((1 - $after),2);
var $recoil = (truth((contains(["scatter","rocket"],$family)))?14:7);
var $muzzle = times(($weapon).muzzle,$WORLD_SCALE);
var $strike = ($angle - times(times($side,$kick),(truth((equal($family,"scatter")))?0.3:0.12)));
if(truth((compare($age,0.12) < 0))){
var $effect = (truth((equal($family,"amber")))?"shot_amber":plus("release_",$family));
method($attacks,"append",[$age,($_sprite)(($art.directional_texture)($effect,$angle),plus($x,times($ux,plus($muzzle,8))),plus($y,times($uy,plus($muzzle,8))),(truth((equal($family,"scatter")))?61:43),undefined,(1 - ($age / 0.12)))]);
}
var $force = (-$kick);
}
if(truth((equal($family,"jab")))){
var $travel = times($launch,$recovery);
var $pull = times(times(12.0,($math.sin)(times(($math).pi,$prep))),(1.0 - $launch));
var $x = plus($x,(times(($tx - $x),$travel) - times($ux,$pull)));
var $y = plus($y,(times(($ty - $y),$travel) - times($uy,$pull)));
} else {
if(truth((!truth($melee)))){
var $x = ($x - times(times($ux,$recoil),$kick));
var $y = ($y - times(times($uy,$recoil),$kick));
} else {
var $x = plus($x,times(($tx - $x),$blend));
var $y = plus($y,times(($ty - $y),$blend));
}
}
var $aim = plus($rest,times((modulo(plus(($strike - $rest),($math).pi),times(2,($math).pi)) - ($math).pi),$blend));
var $lean_x = plus($lean_x,times($ux,$force));
var $lean_y = plus($lean_y,times($uy,$force));
}
method($gear,"append",($_sprite)(($art.battle_weapon_texture)(($weapon).wid,$aim),$x,$y,$size));
}
for (var _v29=iter(($g).impacts), _v30=0; _v30<_v29.length; _v30++) {
var _v31=_v29[_v30]; var $x = _v31[0]; var $y = _v31[1]; var $at = _v31[2]; var $critical = _v31[3]; var $family = _v31[4]; var $blast_radius = _v31[5];
var $progress = ((($view).elapsed - $at) / 0.23);
if(truth((compare(0,$progress) <= 0 && compare($progress,1) < 0))){
var _v28=($view.screen)($x,$y); var $sx = _v28[0]; var $sy = _v28[1];
var $phase = ($min)(2,($int)(times($progress,3)));
var $effect = (truth((function(v){return truth(v)?(equal($phase,0)):v;})($critical))?"critical":modulo("hit_%s_%d",[$family,$phase]));
var $size = plus((truth($critical)?51:37),times(12,$progress));
if(truth($blast_radius)){
var $effect = modulo("hit_rocket_%d",$phase);
var $size = times(times(2.3,$blast_radius),$WORLD_SCALE);
}
method($impacts,"append",($_sprite)(plus(($art).BATTLE_DIR,$effect),$sx,($sy - 3),$size,undefined,Math.pow((1.0 - $progress),0.55)));
}
}
for (var _v33=iter(($g).fire_pools), _v34=0; _v34<_v33.length; _v34++) {
var _v35=_v33[_v34]; var $x = _v35[0]; var $y = _v35[1]; var $_ = _v35[2]; var $_ = _v35[3]; var $_ = _v35[4];
var _v32=($view.screen)($x,$y); var $sx = _v32[0]; var $sy = _v32[1];
if(truth((function(v){return truth(v)?(compare(0,$sy) <= 0 && compare($sy,($layout).DESIGN_H) <= 0):v;})((compare(0,$sx) <= 0 && compare($sx,($layout).DESIGN_W) <= 0)))){
var $phase = modulo(($int)(times(($view).elapsed,8)),3);
method($impacts,"append",($_sprite)(plus(($art).BATTLE_DIR,modulo("hit_rocket_%d",$phase)),$sx,$sy,92,undefined,0.65));
}
}
for (var _v37=iter(($g).dig_sites), _v38=0; _v38<_v37.length; _v38++) {
var _v39=_v37[_v38]; var $x = _v39[0]; var $y = _v39[1]; var $_ = _v39[2];
var _v36=($view.screen)($x,$y); var $sx = _v36[0]; var $sy = _v36[1];
if(truth((function(v){return truth(v)?(compare(0,$sy) <= 0 && compare($sy,($layout).DESIGN_H) <= 0):v;})((compare(0,$sx) <= 0 && compare($sx,($layout).DESIGN_W) <= 0)))){
method($impacts,"append",($_sprite)(($art.survivor_item_texture)("item_dig_site"),$sx,$sy,40));
}
}
for (var _v41=iter(slicePy(($g).fire_trail,null,null,2)), _v42=0; _v42<_v41.length; _v42++) {
var _v43=_v41[_v42]; var $x = _v43[0]; var $y = _v43[1]; var $end = _v43[2];
var _v40=($view.screen)($x,$y); var $sx = _v40[0]; var $sy = _v40[1];
if(truth((function(v){return truth(v)?(compare(0,$sy) <= 0 && compare($sy,($layout).DESIGN_H) <= 0):v;})((compare(0,$sx) <= 0 && compare($sx,($layout).DESIGN_W) <= 0)))){
method($impacts,"append",($_sprite)(($art.survivor_item_texture)("item_magma_boots"),$sx,$sy,19,undefined,($min)(0.75,($end - ($view).elapsed))));
}
}
for (var _v45=iter(($g).pets), _v46=0; _v46<_v45.length; _v46++) {
var $pet = _v45[_v46];
if(truth((compare(($view).elapsed,($pet).aura_until) < 0))){
var _v44=($view.object_position)($pet); var $sx = _v44[0]; var $sy = _v44[1];
var $size = times(times(($pets).BOT_SLOW_RADIUS,2),$WORLD_SCALE);
var $pulse = plus(0.27,times(0.12,($math.sin)(times(($view).elapsed,9))));
method($impacts,"append",($_sprite)(plus(($art).BATTLE_DIR,"bot_slow"),$sx,$sy,$size,undefined,$pulse));
}
}
var $head_x = (truth($orbiting)?$px:plus($px,($max)(-5,($min)(5,$lean_x))));
var $head_y = (truth($orbiting)?plus($py,$bob):plus((plus($py,$bob) - 4),($max)(-4,($min)(4,$lean_y))));
var $player = ($_sprite)(($art.battle_player_texture)(($g).char_id),$head_x,$head_y,($layout).PLAYER_SIZE,undefined,(truth((compare(($g).iframe,0.05) > 0))?0.6:1.0));
method($attacks,"sort",{"key":function($entry){

return at($entry,0);
return null;
}});
return [$player,$gear,(function(){var out=[];for (var _v47=iter(slicePy($attacks,null,($layout).ATTACK_SLOTS,null)), _v48=0; _v48<_v47.length; _v48++) {
var _v49=_v47[_v48]; var $_ = _v49[0]; var $sprite = _v49[1];
out.push($sprite);
} return out;}()),$impacts];
return null;
};})(null);
var $ground_sprites=function($g,$view){

var $sprites = [];
for (var _v51=iter(($g).pets), _v52=0; _v52<_v51.length; _v52++) {
var $pet = _v51[_v52];
var _v50=($view.object_position)($pet); var $x = _v50[0]; var $y = _v50[1];
if(truth((equal(($pet).kind,"wandering_bot")))){
var $facing = (truth(($pet).facing_left)?"left":"right");
var $step = modulo(($int)((($pet).walk_distance / 12)),4);
var $texture = plus(($art).BATTLE_DIR,modulo("wandering_bot_%s_%d",[$facing,$step]));
method($sprites,"append",[$pet,($_sprite)($texture,$x,($y - 8),49)]);
continue;
}
var $bob = (truth((function(v){return truth(v)?(!contains(($pets).EGGS,($pet).kind)):v;})((compare(($pet).hp,0) > 0)))?times(2.8,($math.sin)(plus(times(($view).elapsed,10),($pet).phase))):0);
method($sprites,"append",[$pet,($_sprite)(($art.survivor_item_texture)(plus("item_",($pet).kind)),$x,plus(($y - 3),$bob),38,undefined,(truth((compare(($pet).hp,0) > 0))?1.0:0.4))]);
}
for (var _v54=iter(($g).turrets), _v55=0; _v55<_v54.length; _v55++) {
var $turret = _v54[_v55];
var $kind = at(($turret).spec,"type");
if(truth((equal($kind,"landmines")))){
continue;
}
var _v53=($view.object_position)($turret); var $x = _v53[0]; var $y = _v53[1];
var $age = (($view).elapsed - ($turret).action_at);
var $firing = (function(v){return truth(v)?(compare(0,$age) <= 0 && compare($age,0.15) < 0):v;})((compare(($turret).action_at,0) >= 0));
if(truth((contains($TURRET_STYLES,$kind)))){
var $angle = (truth($firing)?($turret).action_angle:($view.turret_angle)($turret));
var $pose = (truth($firing)?"fire":"idle");
var $texture = ($art.directional_texture)(modulo("construct_%s_%s",[at($TURRET_STYLES,$kind),$pose]),$angle);
method($sprites,"append",[$turret,($_sprite)($texture,$x,($y - 4),58)]);
} else {
if(truth((equal($kind,"tyler")))){
var $pose = (truth($firing)?"release":(truth((compare(($turret).cooldown,0.36) < 0))?"charge":"rest"));
method($sprites,"append",[$turret,($_sprite)(plus(plus(($art).BATTLE_DIR,"tyler_"),$pose),$x,($y - 6),49)]);
} else {
var $size = (truth($firing)?plus(36,times(5,(1 - ($age / 0.15)))):36);
var $key = (truth((equal($kind,"turret_damage_taken")))?"bleeding_turret":$kind);
method($sprites,"append",[$turret,($_sprite)(($art.survivor_item_texture)(plus("item_",$key)),$x,$y,$size)]);
}
}
}
for (var _v57=iter(($g).mines), _v58=0; _v58<_v57.length; _v58++) {
var $mine = _v57[_v58];
var _v56=($view.screen)(at($mine,0),at($mine,1)); var $x = _v56[0]; var $y = _v56[1];
method($sprites,"append",[["mine",at($mine,0),at($mine,1)],($_sprite)(($art.survivor_item_texture)("item_landmines"),$x,$y,22)]);
}
for (var _v60=iter(($sorted)(($g).golds,{"key":function($pickup){

return (!truth(($pickup).kind));
return null;
}})), _v61=0; _v61<_v60.length; _v61++) {
var $pickup = _v60[_v61];
var _v59=($view.object_position)($pickup); var $x = _v59[0]; var $y = _v59[1];
var $texture = at([($art).GOLD_ICON,($art).FRUIT_ICON,($art).BOX_ICON],($pickup).kind);
method($sprites,"append",[$pickup,($_sprite)($texture,$x,$y,(truth(($pickup).kind)?24:14))]);
}
var $visible = [];
var $seen = ($set)();
for (var _v64=iter($sprites), _v65=0; _v65<_v64.length; _v65++) {
var _v66=_v64[_v65]; var $owner = _v66[0]; var $sprite = _v66[1];
var _v62=$sprite; var $_ = _v62[0]; var _v63=_v62[1]; var $x = _v63[0]; var $y = _v63[1]; var $width = _v63[2]; var $height = _v63[3]; var $_ = _v62[2];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?(compare($y,($layout).DESIGN_H) < 0):v;})((compare($x,($layout).DESIGN_W) < 0)):v;})((compare(plus($y,$height),0) > 0)):v;})((compare(plus($x,$width),0) > 0)):v;})((!contains($seen,$owner))))){
method($visible,"append",[$owner,$sprite]);
method($seen,"add",$owner);
}
}
return $visible;
return null;
};
var $projectile_sprite=(function(_d0){return function($g,$bullet,$view){
if ($view === undefined) $view = _d0;
var $view = (function(v){return truth(v)?v:($BattleView)($g);})($view);
var _v67=($view.object_position)($bullet); var $sx = _v67[0]; var $sy = _v67[1];
if(truth(($bullet).enemy)){
var $angle = ($math.atan2)(($bullet).vy,($bullet).vx);
return ($_sprite)(($art.directional_texture)("enemy_fire",$angle),$sx,$sy,34);
}
if(truth(($bullet).construct)){
var $kind = at(($bullet).construct,"type");
var $style = (truth((equal($kind,"tyler")))?"arcane":method($TURRET_STYLES,"get",$kind,"amber"));
} else {
var $style = ($strikes.family)(($bullet).weapon_id);
}
var $angle = ($math.atan2)(($bullet).vy,($bullet).vx);
if(truth((equal($style,"throw")))){
var $spin = (truth((!equal(($bullet).weapon_id,"weapon_sticky_grenade")))?times(($view).elapsed,15.0):0.0);
return ($_sprite)(($art.battle_weapon_texture)(($bullet).weapon_id,plus($angle,$spin)),$sx,$sy,33);
}
var $size = (truth((contains(["stone","scatter"],$style)))?26:41);
return ($_sprite)(($art.directional_texture)(plus("bolt_",$style),$angle),$sx,$sy,times($size,(truth(($bullet).crit)?1.16:1.0)));
return null;
};})(null);
return {"BattleView":$BattleView,
"CAMERA_RESPONSE":$CAMERA_RESPONSE,
"DISPLAY_DELAY":$DISPLAY_DELAY,
"MotionSnapshot":$MotionSnapshot,
"TURRET_STYLES":$TURRET_STYLES,
"WORLD_SCALE":$WORLD_SCALE,
"_sprite":$_sprite,
"art":$art,
"combat_sprites":$combat_sprites,
"engine":$engine,
"ground_sprites":$ground_sprites,
"layout":$layout,
"pets":$pets,
"projectile_sprite":$projectile_sprite,
"strikes":$strikes,
"timed_view":$timed_view};
}());
