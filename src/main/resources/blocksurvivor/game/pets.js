// Generated from pets.py by tools/compile_game.py
M["pets"]=(function(){
var $math=M["math"];
var $equipment=M["equipment"];
var $ATTACKS = mapping([["bonk_dog",[10,"stat_melee_damage",0.6,28,150,0]],["blazemander",[1,"stat_elemental_damage",0.01,22,150,0]],["ratzilla",[5,"stat_max_hp",0.1,25,150,0]],["hungry_hungry_dinosaur",[14,"stat_max_hp",0.25,28,150,0]],["catling_gun",[10,"stat_ranged_damage",0.6,55,500,3000]],["mosquitor",[5,"stat_ranged_damage",0.75,45,400,2000]],["bot_o_mine",[10,"stat_engineering",1,32,300,3000]]]);
var $EGGS = mapping([["dino_egg","item_dino_egg_2"],["dino_egg_2","item_dino_egg_1"],["dino_egg_1","item_ammosaurus"]]);
var $KINDS = union(union(($set)($ATTACKS),($set)($EGGS)),$set(["ammosaurus","lootworm","scapegoat","jellyshield","doc_moth","wandering_bot"]));
var $BOT_SLOW_RADIUS = 136;
var $Pet=pyClass($object);
$Pet.prototype.__init__=function($game,$kind,$index,$phase){
var $self=this;
var _v1=[$kind,$index,$phase]; $self.kind = _v1[0]; $self.index = _v1[1]; $self.phase = _v1[2];
$self.x = plus(($game).px,times(90,($math.cos)($phase)));
$self.y = plus(($game).py,times(90,($math.sin)($phase)));
$self.hp = attr($game,"max_hp");
var _v2=0.0; $self.cooldown = _v2; $self.revive = _v2;
$self.special = (truth((equal($kind,"blazemander")))?4.0:5.0);
$self.weapon = null;
$self.aura_until = 0.0;
$self.walk_distance = 0.0;
$self.facing_left = false;
return null;
};
var $deploy=function($game){

var $kinds = (function(){var out=[];for (var _v3=iter(attr($game,"items")), _v4=0; _v4<_v3.length; _v4++) {
var _v5=_v3[_v4]; var $iid = _v5[0]; var $_ = _v5[1];
if(truth((contains($KINDS,slicePy($iid,5,null,null))))){out.push(slicePy($iid,5,null,null));}
} return out;}());
$game.pets = (function(){var out=[];for (var _v6=iter(($enumerate)($kinds)), _v7=0; _v7<_v6.length; _v7++) {
var _v8=_v6[_v7]; var $i = _v8[0]; var $kind = _v8[1];
out.push(($Pet)($game,$kind,$i,(times(times(2,($math).pi),$i) / ($len)($kinds))));
} return out;}());
var $Weapon=M["engine"].Weapon;
var $count = mapping([]);
for (var _v9=iter(($game).pets), _v10=0; _v10<_v9.length; _v10++) {
var $pet = _v9[_v10];
var $index = method($count,"get",($pet).kind,0);
$pet.copy_index = [($pet).kind,$index];
put($count,($pet).kind,plus($index,1));
if(truth((function(v){return truth(v)?($game).weapons:v;})((equal(($pet).kind,"ammosaurus"))))){
var $best = ($max)(($game).weapons,{"key":function($w){

return [($w).lvl,($w.cost)(),at(($game._weapon_params)($w),"dmg")];
return null;
}});
$pet.weapon = ($Weapon)(($best).wid,($best).lvl);
}
}
$game.decoys = (function(){var out=[];for (var _v11=iter(($game).pets), _v12=0; _v12<_v11.length; _v12++) {
var $pet = _v11[_v12];
if(truth((function(v){return truth(v)?v:(equal(($pet).kind,"scapegoat"));})((contains($EGGS,($pet).kind))))){out.push($pet);}
} return out;}());
$game.doc_aura = false;
return null;
};
var $end_wave=function($game){

for (var _v13=iter(($game).pets), _v14=0; _v14<_v13.length; _v14++) {
var $pet = _v13[_v14];
if(truth((function(v){return truth(v)?(compare(($pet).hp,0) > 0):v;})((contains($EGGS,($pet).kind))))){
($equipment.change_item)($game,plus("item_",($pet).kind),at($EGGS,($pet).kind));
}
}
var _v15=[[],[],false]; $game.pets = _v15[0]; $game.decoys = _v15[1]; $game.doc_aura = _v15[2];
return null;
};
var $decoy=function($game,$x,$y){

var $choices = (function(){var out=[];for (var _v16=iter(($game).decoys), _v17=0; _v17<_v16.length; _v17++) {
var $pet = _v16[_v17];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(compare(($math.hypot)(($x - ($pet).x),($y - ($pet).y)),150) < 0);})((equal(($pet).kind,"scapegoat"))):v;})((compare(($pet).hp,0) > 0)))){out.push($pet);}
} return out;}());
return (truth($choices)?($min)($choices,{"key":function($pet){

return plus(Math.pow((($pet).x - $x),2),Math.pow((($pet).y - $y),2));
return null;
}}):null);
return null;
};
var $intercept=function($game,$bullet,$nx,$ny){

var _v18=[($nx - ($bullet).x),($ny - ($bullet).y)]; var $dx = _v18[0]; var $dy = _v18[1];
var $length = plus(times($dx,$dx),times($dy,$dy));
for (var _v19=iter(($game).pets), _v20=0; _v20<_v19.length; _v20++) {
var $p = _v19[_v20];
if(truth((function(v){return truth(v)?v:(!truth((function(v){return truth(v)?v:(contains(($game).decoys,$p));})((equal(($p).kind,"jellyshield")))));})((compare(($p).hp,0) <= 0)))){
continue;
}
var $t = (truth($length)?($min)(1,($max)(0,(plus(times((($p).x - ($bullet).x),$dx),times((($p).y - ($bullet).y),$dy)) / $length))):0);
if(truth((compare(($math.hypot)((plus(($bullet).x,times($dx,$t)) - ($p).x),(plus(($bullet).y,times($dy,$t)) - ($p).y)),plus(20,($bullet).radius)) < 0))){
if(truth((!equal(($p).kind,"jellyshield")))){
$p.hp = (($p).hp - ($bullet).dmg);
}
return true;
}
}
return false;
return null;
};
var $move=function($pet,$x,$y,$speed,$dt,$game){

var _v21=[($x - ($pet).x),($y - ($pet).y)]; var $dx = _v21[0]; var $dy = _v21[1];
var $dist = ($math.hypot)($dx,$dy);
if(truth($dist)){
var $step = ($min)(1,(times($speed,$dt) / $dist));
var $nx = ($max)(16,($min)((($game).map_w - 16),plus(($pet).x,times($dx,$step))));
var $ny = ($max)(16,($min)((($game).map_h - 16),plus(($pet).y,times($dy,$step))));
if(truth((equal(($pet).kind,"wandering_bot")))){
if(truth((compare(($abs)(($nx - ($pet).x)),0.15) > 0))){
$pet.facing_left = (compare($nx,($pet).x) < 0);
}
$pet.walk_distance = plus(($pet).walk_distance,($math.hypot)(($nx - ($pet).x),($ny - ($pet).y)));
}
var _v22=[$nx,$ny]; $pet.x = _v22[0]; $pet.y = _v22[1];
}
return null;
};
var $fire=function($game,$pet,$angle,$damage,$reach,$speed){

var $Bullet=M["engine"].Bullet;
var $b = ($Bullet)();
var _v23=[($pet).x,($pet).y,$damage]; $b.x = _v23[0]; $b.y = _v23[1]; $b.dmg = _v23[2];
var _v24=[times($speed,($math.cos)($angle)),times($speed,($math.sin)($angle))]; $b.vx = _v24[0]; $b.vy = _v24[1];
var _v25=[($reach / $speed),"arrow"]; $b.life = _v25[0]; $b.ico = _v25[1];
$b.weapon_id = (truth((equal(($pet).kind,"blazemander")))?"weapon_wand":"weapon_pistol");
var _v26=[($pet).kind,$pet]; $b.pet_kind = _v26[0]; $b.origin = _v26[1];
method(($game).bullets,"append",$b);
return null;
};
var $on_hit=function($game,$enemy,$kind,$source){

if(truth((equal($kind,"mosquitor")))){
$enemy.vulnerability = ($max)((truth((compare(($enemy).vulnerable_until,($game).elapsed) > 0))?($enemy).vulnerability:0),30);
var _v27=plus(($game).elapsed,5); $enemy.vulnerable_until = _v27; $enemy.marked_until = _v27;
} else {
if(truth((equal($kind,"blazemander")))){
($equipment.ignite)($game,$enemy,$source,5,plus(3,times(0.5,($game.stat)("stat_elemental_damage"))));
}
}
return null;
};
var $forage=function($game,$pet,$dt){

var $hungry = (equal(($pet).kind,"hungry_hungry_dinosaur"));
var $choices = (function(){var out=[];for (var _v28=iter(($game).golds), _v29=0; _v29<_v28.length; _v29++) {
var $g = _v28[_v29];
if(truth((function(v){return truth(v)?(compare(($math.hypot)((($g).x - ($pet).x),(($g).y - ($pet).y)),600) < 0):v;})((equal(($g).kind,(truth($hungry)?1:0)))))){out.push($g);}
} return out;}());
if(truth((!truth($hungry)))){
method($choices,"extend",(function(){var out=[];for (var _v30=iter(($game).enemies), _v31=0; _v31<_v30.length; _v31++) {
var $e = _v30[_v31];
if(truth((function(v){return truth(v)?(compare(($math.hypot)((($e).x - ($pet).x),(($e).y - ($pet).y)),600) < 0):v;})(($e).neutral))){out.push($e);}
} return out;}()));
}
if(truth((!truth($choices)))){
return false;
}
var $obj = ($min)($choices,{"key":function($a){

return plus(Math.pow((($a).x - ($pet).x),2),Math.pow((($a).y - ($pet).y),2));
return null;
}});
($move)($pet,($obj).x,($obj).y,360,$dt,$game);
if(truth((compare(($math.hypot)((($obj).x - ($pet).x),(($obj).y - ($pet).y)),26) <= 0))){
if(truth((contains(($game).enemies,$obj)))){
($game.hit_enemy)($obj,attr($obj,"max_hp"),0,1,0,0);
} else {
method(($game).golds,"remove",$obj);
if(truth($hungry)){
var $key = ($pet).copy_index;
put(($game).pet_growth,$key,plus(method(($game).pet_growth,"get",$key,0),1));
} else {
if(truth((compare((($game).rng.random)(),0.1) < 0))){
$obj.value = times(attr($obj,"value"),2);
}
($game.pickup)($obj);
}
}
}
return true;
return null;
};
var $update=function($game,$dt){

$game.doc_aura = false;
for (var _v47=iter(($game).pets), _v48=0; _v48<_v47.length; _v48++) {
var $p = _v47[_v48];
var $kind = ($p).kind;
if(truth((contains($EGGS,$kind)))){
continue;
}
if(truth((compare(($p).hp,0) <= 0))){
if(truth((equal($kind,"scapegoat")))){
$p.revive = (truth((compare(($math.hypot)((($p).x - ($game).px),(($p).y - ($game).py)),100) <= 0))?plus(($p).revive,$dt):0);
if(truth((compare(($p).revive,2) >= 0))){
var _v32=[attr($game,"max_hp"),0]; $p.hp = _v32[0]; $p.revive = _v32[1];
}
}
continue;
}
var $target = ($game._nearest_enemy)(($p).x,($p).y);
if(truth((equal($kind,"mosquitor")))){
var $choices = (function(){var out=[];for (var _v33=iter(($game).enemies), _v34=0; _v34<_v33.length; _v34++) {
var $e = _v33[_v34];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare(($e).charm_until,($game).elapsed) <= 0):v;})((compare(($e).marked_until,($game).elapsed) <= 0)):v;})((!truth(($e).neutral))))){out.push($e);}
} return out;}());
var $target = (truth($choices)?($min)($choices,{"key":function($e){

return plus(Math.pow((($e).x - ($p).x),2),Math.pow((($e).y - ($p).y),2));
return null;
}}):null);
}
if(truth((function(v){return truth(v)?($forage)($game,$p,$dt):v;})((contains(["lootworm","hungry_hungry_dinosaur"],$kind))))){
continue;
}
var $angle = plus(times(($game).elapsed,(truth((equal($kind,"mosquitor")))?0.6:0.9)),($p).phase);
var $radius = (truth((equal($kind,"wandering_bot")))?165:95);
var _v35=[plus(($game).px,times($radius,($math.cos)($angle))),plus(($game).py,times($radius,($math.sin)($angle)))]; var $x = _v35[0]; var $y = _v35[1];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare(($math.hypot)((($target).x - ($game).px),(($target).y - ($game).py)),600) < 0):v;})((contains(["bonk_dog","blazemander","ratzilla","hungry_hungry_dinosaur","ammosaurus"],$kind))):v;})($target))){
var _v36=[($target).x,($target).y]; var $x = _v36[0]; var $y = _v36[1];
}
if(truth((contains(["doc_moth","scapegoat"],$kind)))){
var $x = plus((($game).map_w / 2),times(times(0.37,($game).map_w),($math.cos)(times(0.4,$angle))));
var $y = plus((($game).map_h / 2),times(times(0.37,($game).map_h),($math.sin)(times(0.65,$angle))));
}
($move)($p,$x,$y,300,$dt,$game);
if(truth((equal($kind,"doc_moth")))){
$game.doc_aura = union(($game).doc_aura,(compare(($math.hypot)((($p).x - ($game).px),(($p).y - ($game).py)),200) <= 0));
}
if(truth((equal($kind,"wandering_bot")))){
for (var _v37=iter(($game).enemies), _v38=0; _v38<_v37.length; _v38++) {
var $e = _v37[_v38];
if(truth((function(v){return truth(v)?(compare(($math.hypot)((($e).x - ($p).x),(($e).y - ($p).y)),$BOT_SLOW_RADIUS) <= 0):v;})((!truth(($e).neutral))))){
$p.aura_until = plus(($game).elapsed,0.24);
if(truth((function(v){return truth(v)?v:(compare(($e).slow_percent,50) <= 0);})((compare(($e).slow_until,($game).elapsed) <= 0)))){
$e.slow_until = ($max)(($e).slow_until,plus(($game).elapsed,0.12));
$e.slow_percent = 50;
}
}
}
}
if(truth((function(v){return truth(v)?($p).weapon:v;})((equal($kind,"ammosaurus"))))){
var $w = ($p).weapon;
$w.cd = (($w).cd - $dt);
if(truth((function(v){return truth(v)?(compare(($w).cd,0) <= 0):v;})($target))){
var $params = ($game._weapon_params)($w);
if(truth((compare(($math.hypot)((($target).x - ($p).x),(($target).y - ($p).y)),plus(at($params,"rmax"),($target).radius)) <= 0))){
($game._fire)($w,$params,$target,[($p).x,($p).y]);
if(truth(at($params,"melee"))){
($game._melee_hit)($w,$params,($w).attack_angle,[($p).x,($p).y]);
$w.pending = null;
}
var $reload = method(($w.rec)(),"get","reload");
var $factor = (truth((function(v){return truth(v)?(equal(modulo(($w).shots,at($reload,0)),0)):v;})($reload))?(at($reload,1) / at(($w.rec)(),"cd")):1);
$w.cd = (times(at($params,"cd"),$factor) / 60.0);
}
}
}
if(truth((!contains($ATTACKS,$kind)))){
continue;
}
var _v39=at($ATTACKS,$kind); var $base = _v39[0]; var $stat = _v39[1]; var $ratio = _v39[2]; var $cooldown = _v39[3]; var $reach = _v39[4]; var $speed = _v39[5];
var $bonus = ($sum)((function(){var out=[];for (var _v40=iter(method(($game).equipment_events,"get","weapon_scaling_stats",[])), _v41=0; _v41<_v40.length; _v41++) {
var _v42=_v40[_v41]; var $k = _v42[0]; var $n = _v42[1]; var $_ = _v42[2];
out.push((times(($game.stat)($k),$n) / 100.0));
} return out;}()));
var $damage = ($max)(1,times(plus(plus(plus($base,times($ratio,($game.stat)($stat))),$bonus),method(($game).pet_growth,"get",($p).copy_index,0)),plus(1,(($game.stat)("stat_percent_damage") / 100.0))));
$p.special = (($p).special - $dt);
if(truth((compare(($p).special,0) <= 0))){
$p.special = (truth((equal($kind,"blazemander")))?4:5);
if(truth((equal($kind,"blazemander")))){
for (var _v43=iter(($range)(8)), _v44=0; _v44<_v43.length; _v44++) {
var $i = _v43[_v44];
($fire)($game,$p,(times(($math).pi,$i) / 4),$damage,300,600);
}
} else {
if(truth((equal($kind,"bot_o_mine")))){
method(($game).mines,"append",[($p).x,($p).y,$damage]);
} else {
if(truth((function(v){return truth(v)?$target:v;})((equal($kind,"bonk_dog"))))){
($move)($p,($target).x,($target).y,320,1,$game);
($equipment.blast)($game,($p).x,($p).y,plus(8,times(0.4,($game.stat)("stat_melee_damage"))),110);
}
}
}
}
$p.cooldown = (($p).cooldown - $dt);
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare(($math.hypot)((($target).x - ($p).x),(($target).y - ($p).y)),plus($reach,($target).radius)) > 0);})((compare(($p).cooldown,0) > 0));})(($target === null)))){
continue;
}
$p.cooldown = ($cooldown / 60.0);
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(function(){for (var _v45=iter(($game).pets), _v46=0; _v46<_v45.length; _v46++) {
var $other = _v45[_v46];
if(truth((function(v){return truth(v)?(compare(($math.hypot)((($p).x - ($other).x),(($p).y - ($other).y)),150) <= 0):v;})(($other !== $p))))return true;
} return false;}());})((compare(($math.hypot)((($p).x - ($game).px),(($p).y - ($game).py)),150) <= 0)):v;})((equal($kind,"catling_gun"))))){
$p.cooldown = times(($p).cooldown,0.5);
}
if(truth($speed)){
($fire)($game,$p,($math.atan2)((($target).y - ($p).y),(($target).x - ($p).x)),$damage,$reach,$speed);
} else {
($game.hit_enemy)($target,$damage,0,1,0,0);
($on_hit)($game,$target,$kind,$p);
}
}
return null;
};
return {"ATTACKS":$ATTACKS,
"BOT_SLOW_RADIUS":$BOT_SLOW_RADIUS,
"EGGS":$EGGS,
"KINDS":$KINDS,
"Pet":$Pet,
"decoy":$decoy,
"deploy":$deploy,
"end_wave":$end_wave,
"equipment":$equipment,
"fire":$fire,
"forage":$forage,
"intercept":$intercept,
"move":$move,
"on_hit":$on_hit,
"update":$update};
}());
