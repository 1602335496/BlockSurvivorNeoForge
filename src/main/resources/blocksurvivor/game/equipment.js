// Generated from equipment.py by tools/compile_game.py
M["equipment"]=(function(){
var $math=M["math"];
var $attributes=M["attributes"];
var $structures=M["structures"];
var $tables=M["tables"];
var $ignite=function($game,$target,$source,$ticks,$damage){

if(truth(method((($game).stats).rules,"get","burning_stacks"))){
var $key = (truth(($source !== null))?$source:"environment");
put(($target).burn_sources,$key,[$ticks,($max)(1,$damage)]);
$target.burn_left = ($max)((function(){var out=[];for (var _v1=iter(method(($target).burn_sources,"values")), _v2=0; _v2<_v1.length; _v2++) {
var $row = _v1[_v2];
out.push(at($row,0));
} return out;}()));
$target.burn_damage = ($sum)((function(){var out=[];for (var _v3=iter(method(($target).burn_sources,"values")), _v4=0; _v4<_v3.length; _v4++) {
var $row = _v3[_v4];
out.push(at($row,1));
} return out;}()));
} else {
if(truth((function(v){return truth(v)?v:(!truth(($target).burn_left));})((compare($damage,($target).burn_damage) >= 0)))){
var _v5=[$ticks,($max)(1,$damage)]; $target.burn_left = _v5[0]; $target.burn_damage = _v5[1];
}
}
return null;
};
var $blast=function($game,$x,$y,$base,$radius){

method(($game).sound_events,"add","blast");
var $damage = ($max)(1,times($base,plus(1,(plus(($game.stat)("explosion_damage"),($game.stat)("stat_percent_damage")) / 100.0))));
var $radius = times($radius,($max)(0,plus(1,(($game.stat)("explosion_size") / 100.0))));
method(($game).impacts,"append",[$x,$y,($game).elapsed,false,"rocket",$radius]);
($game.blast_hits)($x,$y,$damage,$radius);
return null;
};
var $projectile=function($game,$x,$y,$angle,$damage){

var $Bullet=M["engine"].Bullet;
var $bullet = ($Bullet)();
var _v6=[$x,$y,($max)(1,$damage)]; $bullet.x = _v6[0]; $bullet.y = _v6[1]; $bullet.dmg = _v6[2];
var _v7=[times(850,($math.cos)($angle)),times(850,($math.sin)($angle))]; $bullet.vx = _v7[0]; $bullet.vy = _v7[1];
var _v8=[0.75,"weapon_pistol","arrow"]; $bullet.life = _v8[0]; $bullet.weapon_id = _v8[1]; $bullet.ico = _v8[2];
method(($game).bullets,"append",$bullet);
return $bullet;
return null;
};
var $choose_arrow=function($game){

var $keys = ["stat_melee_damage","stat_ranged_damage","stat_elemental_damage","stat_engineering"];
var $weights = (function(){var out=[];for (var _v9=iter($keys), _v10=0; _v10<_v9.length; _v10++) {
var $key = _v9[_v10];
out.push(($max)(1,plus(1,($game.stat)($key))));
} return out;}());
var $roll = times((($game).rng.random)(),($sum)($weights));
for (var _v11=iter(($zip)($keys,$weights)), _v12=0; _v12<_v11.length; _v12++) {
var _v13=_v11[_v12]; var $key = _v13[0]; var $weight = _v13[1];
var $roll = ($roll - $weight);
if(truth((compare($roll,0) < 0))){
return $key;
}
}
return at($keys,-1);
return null;
};
var $hit_effects=function($game,$enemy,$weapon,$damage,$arrow_stat){

var $rec = ($weapon.rec)();
var $events = method($rec,"get","events",mapping([]));
var $spec = method($rec,"get","secondary_shot");
if(truth($spec)){
var _v14=$spec; var $count = _v14[0]; var $base = _v14[1]; var $stat = _v14[2]; var $ratio = _v14[3]; var $bounces = _v14[4];
var $target = ($game._nearest_enemy)(($enemy).x,($enemy).y,$enemy);
var $aim = (truth($target)?($math.atan2)((($target).y - ($enemy).y),(($target).x - ($enemy).x)):times(times((($game).rng.random)(),2),($math).pi));
for (var _v16=iter(($range)($count)), _v17=0; _v17<_v16.length; _v17++) {
var $i = _v16[_v17];
var $amount = times(plus($base,times($ratio,($game.stat)($stat))),plus(1,(($game.stat)("stat_percent_damage") / 100.0)));
var $shot = ($projectile)($game,($enemy).x,($enemy).y,plus($aim,(times(times($i,2),($math).pi) / $count)),$amount);
var _v15=[$set([$enemy]),$bounces]; $shot.hit_targets = _v15[0]; $shot.bounce = _v15[1];
$shot.slow_area = (equal(($weapon).wid,"weapon_thunder_sword"));
}
}
for (var _v18=iter(method($events,"get","effect_explode_melee",[])), _v19=0; _v19<_v18.length; _v19++) {
var _v20=_v18[_v19]; var $_ = _v20[0]; var $_ = _v20[1]; var $rule = _v20[2];
if(truth((compare((($game).rng.random)(),at($rule,"chance")) < 0))){
($splash)($game,$enemy,$damage,80);
}
}
if(truth((contains($events,"fire_puddle_on_hit")))){
var _v21=at($rec,"burn"); var $ticks = _v21[0]; var $base = _v21[1]; var $ratio = _v21[2];
method(($game).fire_pools,"append",[($enemy).x,($enemy).y,plus(plus(($game).elapsed,2.5),times(0.5,($weapon).lvl)),$ticks,($max)(1,plus($base,times($ratio,($game.stat)("stat_elemental_damage"))))]);
}
if(truth((contains($events,"EFFECT_WEAPON_SLOW_ON_HIT")))){
$enemy.slow_percent = ($min)(90,($max)(0,($game.stat)("stat_engineering")));
$enemy.slow_until = plus(($game).elapsed,2);
}
if(truth((equal($arrow_stat,"stat_melee_damage")))){
var _v22=at(at($events,"EFFECT_CARBON_BOW_MELEE"),0); var $_ = _v22[0]; var $slow = _v22[1]; var $rule = _v22[2];
var _v23=[$slow,plus(($game).elapsed,at($rule,"duration"))]; $enemy.slow_percent = _v23[0]; $enemy.slow_until = _v23[1];
} else {
if(truth((equal($arrow_stat,"stat_engineering")))){
if(truth((compare(times((($game).rng.random)(),100),at(at(at($events,"EFFECT_CARBON_BOW_ENGINEERING"),0),1)) < 0))){
method(($game).mines,"append",[($enemy).x,($enemy).y,($max)(1,plus(10,($game.stat)("stat_engineering")))]);
}
}
}
return null;
};
var $splash=function($game,$target,$damage,$radius){

var $radius = times($radius,($max)(0,plus(1,(($game.stat)("explosion_size") / 100.0))));
method(($game).sound_events,"add","blast");
method(($game).impacts,"append",[($target).x,($target).y,($game).elapsed,false,"rocket",$radius]);
($game.blast_hits)(($target).x,($target).y,$damage,$radius,$target);
return null;
};
var $start_wave=function($game){

var _v24=[[],[],[],[]]; $game.dig_sites = _v24[0]; $game.fire_trail = _v24[1]; $game.fire_pools = _v24[2]; $game.sticky_hits = _v24[3];
$game.slow_until = 0;
$game.low_hp_activations = ($set)();
for (var _v27=iter(method(($game).equipment_events,"get","gain_random_primary_stats_on_go_to_next_wave",[])), _v28=0; _v28<_v27.length; _v28++) {
var _v29=_v27[_v28]; var $_ = _v29[0]; var $value = _v29[1]; var $_ = _v29[2];
for (var _v25=iter(($range)($value)), _v26=0; _v26<_v25.length; _v26++) {
var $_ = _v25[_v26];
($temporary)($game,at((($game).rng.choice)(($attributes).PRIMARY),0),1);
}
}
var $elite_chance = ($game.stat)("extra_elite_next_wave_chance");
if(truth((function(v){return truth(v)?(compare(times((($game).rng.random)(),100),$elite_chance) < 0):v;})($elite_chance))){
var $elites = (function(){var out=[];for (var _v30=iter(method(($tables).ENEMIES,"items")), _v31=0; _v31<_v30.length; _v31++) {
var _v32=_v30[_v31]; var $eid = _v32[0]; var $row = _v32[1];
if(truth((function(v){return truth(v)?(!truth(at($row,14))):v;})(at($row,13)))){out.push($eid);}
} return out;}());
if(truth($elites)){
($game.spawn_enemy)((($game).rng.choice)(($sorted)($elites)),true);
}
}
for (var _v35=iter(method(($game).equipment_events,"get","dig_sites_every_x_waves",[])), _v36=0; _v36<_v35.length; _v36++) {
var _v37=_v35[_v36]; var $_ = _v37[0]; var $count = _v37[1]; var $rule = _v37[2];
if(truth((equal(modulo(($game).wave,at($rule,"value2")),0)))){
for (var _v33=iter(($range)($count)), _v34=0; _v34<_v33.length; _v34++) {
var $_ = _v33[_v34];
method(($game).dig_sites,"append",[(($game).rng.uniform)(90,(($game).map_w - 90)),(($game).rng.uniform)(90,(($game).map_h - 90)),(($game).rng.uniform)(5,6)]);
}
}
}
return null;
};
var $killed=function($game,$enemy){

if(truth(($enemy).neutral)){
if(truth(($game.stat)("tree_turrets"))){
method(($game).turrets,"append",($structures.Structure)(($enemy).x,($enemy).y,at(($structures).STRUCTURES,"item_turret"),0.05));
}
return null;
}
if(truth((function(v){return truth(v)?v:($enemy).burn_damage;})(($enemy).burn_left))){
for (var _v38=iter(($enumerate)(method(($game).equipment_events,"get","gain_stat_for_killed_enemies_while_burning",[]))), _v39=0; _v39<_v38.length; _v39++) {
var _v40=_v38[_v39]; var $index = _v40[0]; var _v41=_v40[1]; var $key = _v41[0]; var $threshold = _v41[1]; var $rule = _v41[2];
var $mark = ["burning_kills",$index];
var $kills = plus(method(($game).equipment_timers,"get",$mark,0),1);
put(($game).equipment_timers,$mark,$kills);
if(truth((function(v){return truth(v)?(compare($kills,times($threshold,4)) <= 0):v;})((equal(modulo($kills,$threshold),0))))){
(($game).stats.bump)($key,at($rule,"value2"));
}
}
}
for (var _v42=iter(method(($game).equipment_events,"get","explode_on_death",[])), _v43=0; _v43<_v42.length; _v43++) {
var _v44=_v42[_v43]; var $_ = _v44[0]; var $_ = _v44[1]; var $rule = _v44[2];
if(truth((compare((($game).rng.random)(),at($rule,"chance")) < 0))){
($blast)($game,($enemy).x,($enemy).y,plus(10,times(0.5,($game.stat)("stat_melee_damage"))),90);
}
}
for (var _v47=iter(method(($game).equipment_events,"get","projectiles_on_death",[])), _v48=0; _v48<_v47.length; _v48++) {
var _v49=_v47[_v48]; var $_ = _v49[0]; var $count = _v49[1]; var $_ = _v49[2];
var $target = ($game._nearest_enemy)(($enemy).x,($enemy).y);
var $angle = (truth($target)?($math.atan2)((($target).y - ($enemy).y),(($target).x - ($enemy).x)):times(times((($game).rng.random)(),2),($math).pi));
for (var _v45=iter(($range)($count)), _v46=0; _v46<_v45.length; _v46++) {
var $_ = _v45[_v46];
($projectile)($game,($enemy).x,($enemy).y,$angle,plus(1,($game.stat)("stat_ranged_damage")));
}
}
return null;
};
var $hurt=function($game){

for (var _v52=iter(method(($game).equipment_events,"get","spines_on_hit",[])), _v53=0; _v53<_v52.length; _v53++) {
var _v54=_v52[_v53]; var $_ = _v54[0]; var $count = _v54[1]; var $rule = _v54[2];
if(truth((compare((($game).rng.random)(),at($rule,"chance")) < 0))){
for (var _v50=iter(($range)($count)), _v51=0; _v51<_v50.length; _v51++) {
var $i = _v50[_v51];
($projectile)($game,($game).px,($game).py,(times(times(2,($math).pi),$i) / $count),plus(5,times(1.5,($game.stat)("stat_armor"))));
}
}
}
return null;
};
var $periodic=function($game,$key,$interval,$dt){

var $elapsed = plus(method(($game).equipment_timers,"get",$key,0),$dt);
var $ticks = ($int)((plus($elapsed,1e-09) / $interval));
put(($game).equipment_timers,$key,($elapsed - times($ticks,$interval)));
return $ticks;
return null;
};
var $temporary=function($game,$key,$amount){

put((($game).stats).temp,$key,plus(method((($game).stats).temp,"get",$key,0),$amount));
return null;
};
var $timed_stats=function($game,$event){

for (var _v55=iter(($enumerate)(method(($game).equipment_events,"get",$event,[]))), _v56=0; _v56<_v55.length; _v56++) {
var _v57=_v55[_v56]; var $index = _v57[0]; var _v58=_v57[1]; var $key = _v58[0]; var $value = _v58[1]; var $rule = _v58[2];
var $marker = [$event,$index];
if(truth((!contains(attr($game,"timed_stats"),$marker)))){
($temporary)($game,$key,$value);
}
put(attr($game,"timed_stats"),$marker,[plus(($game).elapsed,at($rule,"value2")),$key,$value]);
}
return null;
};
var $tick=function($game,$dt){

for (var _v59=iter(($list)(method(attr($game,"timed_stats"),"items"))), _v60=0; _v60<_v59.length; _v60++) {
var _v61=_v59[_v60]; var $marker = _v61[0]; var _v62=_v61[1]; var $end = _v62[0]; var $key = _v62[1]; var $value = _v62[2];
if(truth((compare(($game).elapsed,$end) >= 0))){
($temporary)($game,$key,(-$value));
erase(attr($game,"timed_stats"),$marker);
}
}
for (var _v63=iter(($enumerate)(method(($game).equipment_events,"get","temp_stats_per_interval",[]))), _v64=0; _v64<_v63.length; _v64++) {
var _v65=_v63[_v64]; var $index = _v65[0]; var _v66=_v65[1]; var $key = _v66[0]; var $value = _v66[1]; var $rule = _v66[2];
var $count = ($periodic)($game,["interval",$index],at($rule,"interval"),$dt);
if(truth($count)){
($temporary)($game,$key,times($count,$value));
if(truth(at($rule,"reset_on_hit"))){
put(($game).interval_gains,$key,plus(method(($game).interval_gains,"get",$key,0),times($count,$value)));
}
}
}
var $interval = method((($game).stats).rules,"get","knockback_aura",0);
if(truth((function(v){return truth(v)?($periodic)($game,"knockback_aura",$interval,$dt):v;})($interval))){
for (var _v68=iter(($game).enemies), _v69=0; _v69<_v68.length; _v69++) {
var $enemy = _v68[_v69];
var _v67=[(($enemy).x - ($game).px),(($enemy).y - ($game).py)]; var $dx = _v67[0]; var $dy = _v67[1];
var $dist = ($math.hypot)($dx,$dy);
if(truth((function(v){return truth(v)?(!truth(($enemy).neutral)):v;})((compare(0,$dist) < 0 && compare($dist,225) < 0)))){
var $push = (times(110,(1 - ($min)(1,($enemy).kb_res))) / $dist);
$enemy.x = ($min)((($game).map_w - 16),($max)(16,plus(($enemy).x,times($dx,$push))));
$enemy.y = ($min)((($game).map_h - 16),($max)(16,plus(($enemy).y,times($dy,$push))));
}
}
}
if(truth((compare(0,($game).hp) < 0 && compare(($game).hp,times(0.4,attr($game,"max_hp"))) < 0))){
for (var _v72=iter(["slow_time_when_below_hp","explode_when_below_hp"]), _v73=0; _v73<_v72.length; _v73++) {
var $event = _v72[_v73];
var $rules = method(($game).equipment_events,"get",$event);
if(truth((function(v){return truth(v)?v:(contains(($game).low_hp_activations,$event));})((!truth($rules))))){
continue;
}
method(($game).low_hp_activations,"add",$event);
if(truth((equal($event,"slow_time_when_below_hp")))){
$game.slow_until = plus(($game).elapsed,at(at(at($rules,0),2),"duration_secs"));
} else {
var $stats = ["stat_melee_damage","stat_ranged_damage","stat_elemental_damage","stat_engineering"];
($blast)($game,($game).px,($game).py,plus(100,times(5,($sum)((function(){var out=[];for (var _v70=iter($stats), _v71=0; _v71<_v70.length; _v71++) {
var $k = _v70[_v71];
out.push(($game.stat)($k));
} return out;}())))),220);
}
}
}
for (var _v74=iter(slicePy(($game).dig_sites,null,null,null)), _v75=0; _v75<_v74.length; _v75++) {
var $site = _v74[_v75];
if(truth((compare(($math.hypot)((($game).px - at($site,0)),(($game).py - at($site,1))),60) <= 0))){
put($site,2,(at($site,2) - $dt));
if(truth((compare(at($site,2),0) <= 0))){
($game.spawn_consumable)(at($site,0),at($site,1),2);
method(($game).dig_sites,"remove",$site);
}
}
}
if(truth(($game).sticky_hits)){
var _v76=[($game).sticky_hits,[]]; var $pending = _v76[0]; $game.sticky_hits = _v76[1];
for (var _v77=iter($pending), _v78=0; _v78<_v77.length; _v78++) {
var _v79=_v77[_v78]; var $deadline = _v79[0]; var $target = _v79[1]; var $shot = _v79[2]; var $radius = _v79[3];
if(truth((compare($deadline,($game).elapsed) > 0))){
method(($game).sticky_hits,"append",[$deadline,$target,$shot,$radius]);
continue;
}
if(truth((contains(($game).enemies,$target)))){
($game.hit_enemy)($target,($shot).dmg,($int)(($shot).crit),1,($shot).lifesteal,($shot).knockback,($shot).weapon_id,undefined,($shot).source_weapon);
}
($splash)($game,$target,($shot).dmg,$radius);
}
}
if(truth(($game).fire_pools)){
$game.fire_pools = (function(){var out=[];for (var _v80=iter(($game).fire_pools), _v81=0; _v81<_v80.length; _v81++) {
var $pool = _v80[_v81];
if(truth((compare(at($pool,2),($game).elapsed) > 0))){out.push($pool);}
} return out;}());
for (var _v84=iter(($game).fire_pools), _v85=0; _v85<_v84.length; _v85++) {
var _v86=_v84[_v85]; var $x = _v86[0]; var $y = _v86[1]; var $_ = _v86[2]; var $ticks = _v86[3]; var $damage = _v86[4];
for (var _v82=iter(($game).enemies), _v83=0; _v83<_v82.length; _v83++) {
var $enemy = _v82[_v83];
if(truth((compare(($math.hypot)((($enemy).x - $x),(($enemy).y - $y)),plus(62,($enemy).radius)) <= 0))){
($ignite)($game,$enemy,["pool",$x,$y],$ticks,$damage);
}
}
}
}
if(truth(method(($game).equipment_events,"get","fire_trail"))){
if(truth(($periodic)($game,"fire_trail",0.25,$dt))){
method(($game).fire_trail,"append",[($game).px,($game).py,plus(($game).elapsed,2)]);
}
$game.fire_trail = (function(){var out=[];for (var _v87=iter(($game).fire_trail), _v88=0; _v88<_v87.length; _v88++) {
var $point = _v87[_v88];
if(truth((compare(at($point,2),($game).elapsed) > 0))){out.push($point);}
} return out;}());
for (var _v92=iter(($game).enemies), _v93=0; _v93<_v92.length; _v93++) {
var $enemy = _v92[_v93];
if(truth((function(){for (var _v89=iter(($game).fire_trail), _v90=0; _v90<_v89.length; _v90++) {
var _v91=_v89[_v90]; var $x = _v91[0]; var $y = _v91[1]; var $_ = _v91[2];
if(truth((function(v){return truth(v)?(compare(($abs)(($y - ($enemy).y)),40) <= 0):v;})((compare(($abs)(($x - ($enemy).x)),40) <= 0))))return true;
} return false;}()))){
($ignite)($game,$enemy,"fire_trail",5,plus(3,($game.stat)("stat_elemental_damage")));
}
}
}
var $eyes = method(($game).equipment_events,"get","alien_eyes",[]);
if(truth((function(v){return truth(v)?($periodic)($game,"eyes",3,$dt):v;})($eyes))){
var $Bullet=M["engine"].Bullet;
var $count = ($sum)((function(){var out=[];for (var _v94=iter($eyes), _v95=0; _v95<_v94.length; _v95++) {
var _v96=_v94[_v95]; var $_ = _v96[0]; var $value = _v96[1]; var $_ = _v96[2];
out.push($value);
} return out;}()));
for (var _v100=iter(($range)($count)), _v101=0; _v101<_v100.length; _v101++) {
var $i = _v100[_v101];
var $angle = (times(times(2,($math).pi),$i) / $count);
var $bullet = ($Bullet)();
var _v97=[($game).px,($game).py]; $bullet.x = _v97[0]; $bullet.y = _v97[1];
var _v98=[times(600,($math.cos)($angle)),times(600,($math.sin)($angle))]; $bullet.vx = _v98[0]; $bullet.vy = _v98[1];
$bullet.dmg = ($max)(1,times(plus(6,times(attr($game,"max_hp"),0.5)),plus(1,(($game.stat)("stat_percent_damage") / 100.0))));
var _v99=[1,"ender_eye"]; $bullet.life = _v99[0]; $bullet.ico = _v99[1];
method(($game).bullets,"append",$bullet);
}
}
if(truth(($game).scheduled_heal)){
for (var _v103=iter(($range)((($len)(($game).scheduled_heal) - 1),-1,-1)), _v104=0; _v104<_v103.length; _v104++) {
var $index = _v103[_v104];
var _v102=at(($game).scheduled_heal,$index); var $left = _v102[0]; var $rate = _v102[1];
($game._heal)(times(($min)($dt,$left),$rate));
if(truth((compare($left,$dt) <= 0))){
method(($game).scheduled_heal,"pop",$index);
} else {
put(($game).scheduled_heal,$index,[($left - $dt),$rate]);
}
}
}
return null;
};
var $chance_damage=function($game,$event){

for (var _v105=iter(method(($game).equipment_events,"get",$event,[])), _v106=0; _v106<_v105.length; _v106++) {
var _v107=_v105[_v106]; var $key = _v107[0]; var $scale = _v107[1]; var $rule = _v107[2];
if(truth((compare(times((($game).rng.random)(),100),method($rule,"get","chance",100)) < 0))){
($game._random_stat_hit)(plus(1,(times($scale,($game.stat)($key)) / 100.0)));
}
}
return null;
};
var $change_item=function($game,$iid,$replacement){

var $pos = ($next)((function(){var out=[];for (var _v108=iter(($enumerate)(attr($game,"items"))), _v109=0; _v109<_v108.length; _v109++) {
var _v110=_v108[_v109]; var $i = _v110[0]; var $row = _v110[1];
if(truth((equal(at($row,0),$iid)))){out.push($i);}
} return out;}()),null);
if(truth(($pos === null))){
return false;
}
var $old = at(($tables).ITEMS,$iid);
method(attr($game,"items"),"pop",$pos);
put(($game).taken_items,$iid,(at(($game).taken_items,$iid) - 1));
if(truth((!truth(at(($game).taken_items,$iid))))){
erase(($game).taken_items,$iid);
}
for (var _v111=iter(at($old,4)), _v112=0; _v112<_v111.length; _v112++) {
var _v113=_v111[_v112]; var $key = _v113[0]; var $value = _v113[1];
(($game).stats.bump)($key,(-$value));
}
for (var _v114=iter(at($old,5)), _v115=0; _v115<_v114.length; _v115++) {
var _v116=_v114[_v115]; var $key = _v116[0]; var $value = _v116[1]; var $effect = _v116[2];
if(truth((equal($effect,"equipment_rule")))){
(($game).stats.add_rule)($key,(-$value));
}
}
($game._add_item)($replacement);
return true;
return null;
};
var $on_buy=function($game,$iid){

if(truth((equal($iid,"item_hourglass")))){
$game.wave = ($max)(0,(($game).wave - 1));
($change_item)($game,$iid,"item_broken_hourglass");
} else {
if(truth((function(v){return truth(v)?(function(v){return truth(v)?($game._add_item)($iid):v;})(method(($game).taken_items,"get","item_mirror")):v;})((!equal($iid,"item_mirror"))))){
($change_item)($game,"item_mirror","item_broken_mirror");
}
}
return null;
};
var $on_shop_open=function($game){

for (var _v119=iter(method(($game).equipment_events,"get","upgrade_random_weapon",[])), _v120=0; _v120<_v119.length; _v120++) {
var _v121=_v119[_v120]; var $key = _v121[0]; var $value = _v121[1]; var $_ = _v121[2];
var $choices = (function(){var out=[];for (var _v117=iter(($game).weapons), _v118=0; _v118<_v117.length; _v118++) {
var $w = _v117[_v118];
if(truth((function(v){return truth(v)?($game._weapon_allowed)(($w).wid,plus(($w).lvl,1),true):v;})(($w.can_upgrade)()))){out.push($w);}
} return out;}());
if(truth((function(v){return truth(v)?(!truth(($game.stat)("lock_current_weapons"))):v;})($choices))){
var $weapon = (($game).rng.choice)($choices);
($game._weapon_bonuses)($weapon,-1);
$weapon.lvl = plus(($weapon).lvl,1);
$weapon.ico = at(($weapon.rec)(),"ico");
($game._weapon_bonuses)($weapon,1);
($game._update_loadout)();
} else {
(($game).stats.bump)($key,$value);
}
}
return null;
};
var $swap_stats=function($game){

var $positive = (function(){var out=[];for (var _v122=iter(($attributes).PRIMARY), _v123=0; _v123<_v122.length; _v123++) {
var _v124=_v122[_v123]; var $key = _v124[0]; var $_ = _v124[1]; var $_ = _v124[2];
if(truth((compare(($game.stat)($key),0) > 0))){out.push([($game.stat)($key),$key]);}
} return out;}());
if(truth((compare(($len)($positive),2) >= 0))){
var _v125=[($min)($positive),($max)($positive)]; var $low = _v125[0]; var $high = _v125[1];
var $diff = (at($high,0) - at($low,0));
for (var _v126=iter([[at($low,1),$diff],[at($high,1),(-$diff)]]), _v127=0; _v127<_v126.length; _v127++) {
var _v128=_v126[_v127]; var $key = _v128[0]; var $change = _v128[1];
var $multiplier = (($game).stats.gain_multiplier)($key);
if(truth($multiplier)){
(($game).stats.bump)($key,($change / $multiplier));
}
}
}
return null;
};
var $damage_bonus=function($game,$enemy,$weapon,$crit,$damage){

var $events = (truth($weapon)?method(($weapon.rec)(),"get","events",mapping([])):mapping([]));
var $health = (times(100.0,($enemy).hp) / ($max)(1,attr($enemy,"max_hp")));
for (var _v132=iter(["bonus_damage_against_targets_above_hp","bonus_damage_against_targets_below_hp"]), _v133=0; _v133<_v132.length; _v133++) {
var $name = _v132[_v133];
var $rules = plus(($tuple)(method($events,"get",$name,[])),method(($game).item_hit_rules,"get",$name,[]));
for (var _v129=iter($rules), _v130=0; _v130<_v129.length; _v130++) {
var _v131=_v129[_v130]; var $_ = _v131[0]; var $percent = _v131[1]; var $rule = _v131[2];
var $threshold = method($rule,"get","value2",0);
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?(compare($health,$threshold) < 0):v;})(method($name,"endswith","below_hp"));})((function(v){return truth(v)?(compare($health,$threshold) > 0):v;})(method($name,"endswith","above_hp"))))){
var $damage = times($damage,plus(1,($percent / 100.0)));
}
}
}
var $effects = ($list)(method($events,"get","bonus_current_health_damage",[]));
if(truth($crit)){
method($effects,"extend",method(($game).equipment_events,"get","giant_crit_damage",[]));
}
for (var _v134=iter($effects), _v135=0; _v135<_v134.length; _v135++) {
var _v136=_v134[_v135]; var $_ = _v136[0]; var $percent = _v136[1]; var $rule = _v136[2];
var $damage = plus($damage,(times(($enemy).hp,(truth((function(v){return truth(v)?v:($enemy).boss;})(($enemy).elite))?at($rule,"value2"):$percent)) / 100.0));
}
return $damage;
return null;
};
return {"attributes":$attributes,
"blast":$blast,
"chance_damage":$chance_damage,
"change_item":$change_item,
"choose_arrow":$choose_arrow,
"damage_bonus":$damage_bonus,
"hit_effects":$hit_effects,
"hurt":$hurt,
"ignite":$ignite,
"killed":$killed,
"on_buy":$on_buy,
"on_shop_open":$on_shop_open,
"periodic":$periodic,
"projectile":$projectile,
"splash":$splash,
"start_wave":$start_wave,
"structures":$structures,
"swap_stats":$swap_stats,
"tables":$tables,
"temporary":$temporary,
"tick":$tick,
"timed_stats":$timed_stats};
}());
