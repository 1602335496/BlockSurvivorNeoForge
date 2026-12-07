// Generated from engine.py by tools/compile_game.py
M["engine"]=(function(){
var $Counter=M["collections"].Counter;
var $deque=M["collections"].deque;
var $itertools=M["itertools"];
var $math=M["math"];
var $random=M["random"];
var $T=M["tables"];
var $progression=M["progression"];
var $strikes=M["strikes"];
var $attributes=M["attributes"];
var $equipment=M["equipment"];
var $structures=M["structures"];
var $pets=M["pets"];
var $roles=M["character_rules"];
var $MAX_FUSION = 10;
var $CHARACTER_ROSTER = ["character_well_rounded","character_brawler","character_crazy","character_ranger","character_mage","character_chunky","character_old","character_lucky","character_mutant","character_generalist","character_loud","character_multitasker","character_wildling","character_pacifist","character_gladiator","character_saver","character_sick","character_farmer","character_ghost","character_speedy","character_entrepreneur","character_engineer","character_explorer","character_doctor","character_artificer","character_streamer","character_glutton","character_jack","character_lich","character_apprentice","character_fisherman","character_golem","character_king","character_renegade","character_one_arm","character_bull","character_soldier","character_masochist","character_knight","character_demon","character_baby","character_vagabond","character_technomage","character_vampire","character_wounded"];
var $TICKS = 60.0;
var $MAP_W = 2048.0;
var $MAP_H = 1536.0;
var $VIEW_W = 1000.0;
var $VIEW_H = 562.0;
var $PLAYER_BASE_SPEED = 450.0;
var $PLAYER_RADIUS = 18.0;
var $MIN_COOLDOWN = 2.0;
var $MIN_RANGE = 25.0;
var $DETECTION_RANGE = 200.0;
var $MIN_SWEEP_DISTANCE = 250.0;
var $PICKUP_BASE_RADIUS = 150.0;
var $MAX_GOLD = 50;
var $MIN_GOLD_CHANCE = 0.5;
var $WAVE_COUNT = 20;
var $MAX_WEAPON_SLOTS = 6;
var $SHOP_SLOTS = 4;
var $UPGRADE_CHOICES = 4;
var $DEFAULT_STATS = mapping([["stat_max_hp",10.0],["weapon_slot",6.0],["harvesting_growth",5.0]]);
var $RANGED_AI = ["shooting","spitter","invoker","predator","crab","eel","jellyfish","anglerfish","pufferfish"];
var $CHARGE_AI = ["charging","charger","rhino","croc","mantis","giant","carnivorus","brachiosaurus","silesaurus","therizinosaurus","stintaosaurus","baby_trex","giant_isopod"];
var $SPAWN_AI = ["spawning","spawner","mom"];
var $STATIC_AI = ["0"];
var $NEUTRAL = ["tree"];
var $TREE_STATS = ["\u6a61\u6811",10,5,0,0,0,0,3,1,0,0,1.0,0.2,0,0,"",0];
var $_follow_axis=function($origin,$player,$extent,$arena_extent){

var $center = ($player - ($extent / 2.0));
var $slack = times($extent,0.12);
var $target = ($min)(($max)($origin,($center - $slack)),plus($center,$slack));
return ($max)(0.0,($min)(($arena_extent - $extent),$target));
return null;
};
var $armor_coef=function($armor){

var $p = (10.0 / plus(10.0,(($abs)($armor) / 1.5)));
if(truth((compare($armor,0) < 0))){
return plus((1.0 - $p),1.0);
}
return $p;
return null;
};
var $hp_regen_interval=function($regen){

if(truth((compare($regen,0) <= 0))){
return 99.0;
}
return (5.0 / plus(1.0,(($abs)(($regen - 1.0)) / 2.25)));
return null;
};
var $fmt_num=function($v){

if(truth((compare(($abs)(($v - ($round)($v))),1e-06) < 0))){
return ($str)(($int)(($round)($v)));
}
return method(method(modulo("%.2f",$v),"rstrip","0"),"rstrip",".");
return null;
};
var $stat_text=function($key){

var $special = mapping([["stat_levels","\u5f53\u524d\u7b49\u7ea7"],["stat_curse","\u8bc5\u5492"],["arrow_scaling","\u672c\u7bad\u9009\u4e2d\u7684\u5c5e\u6027"]]);
return method(($T).STAT_TEXT,"get",$key,[method($special,"get",$key,$key),"int"]);
return null;
};
var $_label_for=function($key,$custom){

var $table = $SPECIAL_LABEL;
if(truth((function(v){return truth(v)?(contains($table,$custom)):v;})($custom))){
return at($table,$custom);
}
if(truth((contains($table,$key)))){
return at($table,$key);
}
if(truth((function(v){return truth(v)?(contains($table,slicePy($key,7,null,null))):v;})(method($key,"startswith","effect_")))){
return at($table,slicePy($key,7,null,null));
}
return "";
return null;
};
var $describe_effect=function($key,$value){

if(truth((contains(["effect_increase_stat_gains","effect_reduce_stat_gains","increase_stat_gains","reduce_stat_gains"],$key)))){
return modulo("\u5c5e\u6027\u6536\u76ca %s%d%%",[(truth((compare($value,0) >= 0))?"+":""),$value]);
}
if(truth((function(v){return truth(v)?v:method($key,"startswith","stat_");})((contains(($T).STAT_TEXT,$key))))){
var _v1=($stat_text)($key); var $name = _v1[0]; var $kind = _v1[1];
if(truth((function(v){return truth(v)?v:(equal($name,$key));})((!truth($name))))){
return "";
}
if(truth((equal($kind,"pct")))){
return modulo("%s%s\uff05 %s",[(truth((compare($value,0) >= 0))?"+":""),($fmt_num)($value),$name]);
}
return modulo("%s%s %s",[(truth((compare($value,0) >= 0))?"+":""),($fmt_num)($value),$name]);
}
var $label = ($_label_for)($key,"");
if(truth($label)){
if(truth((function(v){return truth(v)?(!equal(($abs)($value),1)):v;})($value))){
return modulo("%s %s",[$label,($fmt_num)($value)]);
}
return $label;
}
return "";
return null;
};
var $SPECIAL_LABEL = mapping([["starting_weapon_specialty","\u6301\u6709\u8d77\u59cb\u6b66\u5668\u6c60\u4e2d\u7684\u6b66\u5668\u65f6"],["stats_on_level_up","\u5347\u7ea7\u65f6"],["stats_end_of_wave","\u6bcf\u6ce2\u7ed3\u675f"],["stats_next_wave","\u4e0b\u4e00\u6ce2\u4e34\u65f6"],["temp_stats_while_not_moving","\u9759\u6b62\u65f6"],["temp_stats_per_interval","\u5468\u671f\u4e34\u65f6"],["temp_stats_on_hit","\u547d\u4e2d\u65f6\u4e34\u65f6"],["starting_weapon","\u8d77\u59cb\u6b66\u5668"],["starting_item","\u8d77\u59cb\u9053\u5177"],["weapon_class_bonus","\u6b66\u5668\u4e13\u7cbe"],["unique_weapon_effects","\u552f\u4e00\u6b66\u5668"],["weapon_scaling_stats","\u6b66\u5668\u500d\u7387"],["heal_on_dodge","\u95ea\u907f\u56de\u8840"],["dmg_on_dodge","\u95ea\u907f\u53cd\u51fb"],["dmg_when_pickup_gold","\u62fe\u53d6\u6750\u6599\u65f6\u4f24\u5bb3"],["dmg_when_death","\u6b7b\u4ea1\u65f6\u4f24\u5bb3"],["gold_on_crit_kill","\u66b4\u51fb\u51fb\u6740\u6389\u843d"],["consumable_stats_while_max","\u6d88\u8017\u54c1\u6ee1\u65f6"],["gain_stat_for_equipped_item_with_stat","\u6309\u88c5\u5907\u53e0\u52a0"],["structures_cooldown_reduction","\u70ae\u53f0\u51b7\u5374"],["upgrade_random_weapon","\u968f\u673a\u5347\u7ea7\u6b66\u5668"],["dodge_cap","\u95ea\u907f\u4e0a\u9650"],["weapon_slot","\u6b66\u5668\u69fd"],["minimum_weapons_in_shop","\u5546\u5e97\u6b66\u5668\u4fdd\u5e95"],["destroy_weapons","\u6467\u6bc1\u6b66\u5668"],["no_melee_weapons","\u4e0d\u80fd\u4f7f\u7528\u8fd1\u6218\u6b66\u5668"],["fog_of_war_permanent","\u6c38\u4e45\u8ff7\u96fe"],["burn_weapon","\u71c3\u70e7\u6b66\u5668"],["beast_master_effect","\u91ce\u517d\u5927\u5e08"],["boosted_wanted_item_tag","\u504f\u597d\u9053\u5177"],["explode_on_death","\u6b7b\u4ea1\u7206\u70b8"],["explode_on_consumable","\u5f00\u7bb1\u7206\u70b8"],["instant_gold_attracting","\u6750\u6599\u7acb\u5373\u5438\u9644"],["wandering_bot","\u6d6e\u6e38\u673a\u5668\u4eba"],["trees","\u6811\u6728"],["one_shot_trees","\u4e00\u51fb\u780d\u6811"],["tree_turrets","\u6811\u6728\u70ae\u53f0"],["effect_turret","\u70ae\u53f0"],["projectiles_on_death","\u6b7b\u4ea1\u5f39\u5e55"],["gain_pct_gold_start_wave","\u5f00\u6ce2\u6750\u6599"],["hp_start_wave","\u5f00\u6ce2\u56de\u8840"],["hp_start_next_wave","\u4e0b\u6ce2\u56de\u8840"],["remove_speed","\u51cf\u901f"],["torture","\u6298\u78e8"],["item_box_gold","\u7bb1\u5b50\u6750\u6599"],["minimum_weapon_in_shop","\u5546\u5e97\u6b66\u5668\u4fdd\u5e95"],["max_weapons","\u6b66\u5668\u4e0a\u9650"],["no_weapons","\u4e0d\u80fd\u4f7f\u7528\u6b66\u5668"],["mute_ton_on_equip_chance","\u88c5\u5907\u53d8\u5f02\u51e0\u7387"]]);
var $describe_special=function($key,$value,$custom){

var $key = (function(v){return truth(v)?v:"";})($key);
var $custom = (function(v){return truth(v)?v:"";})($custom);
var $label = (function(v){return truth(v)?v:(function(v){return truth(v)?v:"";})(method($SPECIAL_LABEL,"get",$key));})(method($SPECIAL_LABEL,"get",$custom));
if(truth((equal($custom,"equipment_rule")))){
var $rule = (function(v){return truth(v)?v:$label;})(method(mapping([["weapon_slot","\u53ef\u88c5\u5907\u6b66\u5668\u6570"],["lose_hp_per_second","\u6bcf\u79d2\u5931\u53bb\u751f\u547d"],["hit_protection","\u62b5\u6321\u53d7\u51fb\u6b21\u6570"],["hp_cap","\u9501\u5b9a\u5f53\u524d\u6700\u5927\u751f\u547d\u503c"],["speed_cap","\u9501\u5b9a\u5f53\u524d\u901f\u5ea6"],["burn_chance","\u547d\u4e2d\u65f6\u6709\u51e0\u7387\u5f15\u71c3"],["effect_weapon_class_bonus","\u6b66\u5668\u4e13\u7cbe"],["map_size","\u573a\u5730\u5927\u5c0f"],["projectiles","\u989d\u5916\u53d1\u5c04\u5f39\u4e38"]]),"get",method($key,"lower")));
return (truth($rule)?(truth($value)?modulo("%s %s",[$rule,($fmt_num)($value)]):$rule):"");
}
if(truth((contains(["effect_max_weapons","effect_no_weapons"],$custom)))){
return modulo("\u53ef\u88c5\u5907 %d \u628a\u6b66\u5668",$value);
}
if(truth(method($key,"startswith","item_"))){
var $it = method(($T).ITEMS,"get",$key);
return plus("\u8d77\u59cb\u9053\u5177\uff1a",(truth($it)?at($it,0):$key));
}
if(truth(method($key,"startswith","weapon_"))){
var $wid = at(method($key,"rsplit","_",1),0);
var $w = method(($T).WEAPONS,"get",$wid);
return plus("\u8d77\u59cb\u6b66\u5668\uff1a",(truth($w)?at($w,0):$key));
}
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(contains(["knockback","xp_gain"],$key));})((contains(($T).STAT_TEXT,$key)));})(method($key,"startswith","stat_")))){
var $base = ($describe_effect)($key,$value);
return (truth($label)?plus(plus($label," "),$base):$base);
}
if(truth($label)){
if(truth($value)){
return modulo("%s %s",[$label,($fmt_num)($value)]);
}
return $label;
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(contains($SPECIAL_LABEL,$custom)):v;})($custom):v;})((!truth($key))))){
return at($SPECIAL_LABEL,$custom);
}
return "";
return null;
};
var $describe_item=function($iid){

var $it = method(($T).ITEMS,"get",$iid);
if(truth((!truth($it)))){
return "";
}
var $parts = ($list)(at(($T).ITEM_INFO,$iid));
if(truth((compare(at($it,6),0) > 0))){
method($parts,"append",modulo("\u6bcf\u5c40\u6700\u591a %d \u4ef6",at($it,6)));
}
return method("\uff0c","join",$parts);
return null;
};
var $describe_weapon=function($wid,$lvl){

var $w = method(($T).WEAPONS,"get",$wid);
if(truth((!truth($w)))){
return "";
}
var $rec = (function(v){return truth(v)?v:method(at($w,2),"get",1);})(method(at($w,2),"get",$lvl));
if(truth((!truth($rec)))){
return "";
}
var $kind = (truth((equal(at($w,1),0)))?"\u8fd1\u6218":"\u8fdc\u7a0b");
var $dps = (method($rec,"get","dmg",0) / ($max)(1.0,(method($rec,"get","cd",30) / $TICKS)));
var $bits = [modulo("%s\u6b66\u5668",$kind),modulo("\u4f24\u5bb3 %s",($fmt_num)(method($rec,"get","dmg",0))),modulo("\u6bcf\u79d2 %s",($fmt_num)($dps)),modulo("\u5c04\u7a0b %d",($int)(method($rec,"get","rmax",0)))];
if(truth(method($rec,"get","prc"))){
method($bits,"append",modulo("\u8d2f\u901a %d",at($rec,"prc")));
}
if(truth((compare(method($rec,"get","npj",0),1) > 0))){
method($bits,"append",modulo("%d \u53d1",at($rec,"npj")));
}
if(truth(method($rec,"get","cc"))){
method($bits,"append",modulo("\u66b4\u51fb %d%%",($int)(times(at($rec,"cc"),100))));
}
return method("  ","join",$bits);
return null;
};
var $starting_gear=function($cid){

var $char = at(($T).CHARS,$cid);
var $gear = (function(){var out=[];for (var _v2=iter(at($char,5)), _v3=0; _v3<_v2.length; _v3++) {
var $iid = _v2[_v3];
if(truth((contains(($T).ITEMS,$iid)))){out.push(["item",$iid,1]);}
} return out;}());
for (var _v5=iter(at($char,3)), _v6=0; _v6<_v5.length; _v6++) {
var _v7=_v5[_v6]; var $key = _v7[0]; var $count = _v7[1]; var $effect = _v7[2];
if(truth((function(v){return truth(v)?(contains(($T).ITEMS,$key)):v;})((equal($effect,"starting_item"))))){
method($gear,"append",["item",$key,$count]);
} else {
if(truth((equal($effect,"starting_weapon")))){
var _v4=method($key,"rpartition","_"); var $wid = _v4[0]; var $_ = _v4[1]; var $tier = _v4[2];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(contains(at(at(($T).WEAPONS,$wid),2),($int)($tier))):v;})(method($tier,"isdigit")):v;})((contains(($T).WEAPONS,$wid))))){
method($gear,"append",["fixed",$wid,($int)($tier)]);
}
}
}
}
return $gear;
return null;
};
var $start_weapon_display=(function(_d0){return function($wid,$tier){
if ($tier === undefined) $tier = _d0;
var _v8=at(($T).WEAPONS,$wid); var $name = _v8[0]; var $kind = _v8[1]; var $levels = _v8[2];
if(truth(($tier === null))){
var $tier = ($min)($levels);
}
var $weapon = at($levels,$tier);
var $weapon_type = (truth((equal($kind,0)))?"\u8fd1\u6218":"\u8fdc\u7a0b");
var $stats = [($fmt_num)(method($weapon,"get","dmg",1)),modulo("%s\uff05  \u00b7  \u00d7%s",[($fmt_num)(times(method($weapon,"get","cc",0),100)),($fmt_num)(method($weapon,"get","cdm",2))]),modulo("%s \u79d2",method(method(modulo("%.2f",(method($weapon,"get","cd",30) / $TICKS)),"rstrip","0"),"rstrip",".")),($fmt_num)(method($weapon,"get","kb",0)),(truth(method($weapon,"get","rmin"))?modulo("%s\u2013%s",[($fmt_num)(at($weapon,"rmin")),($fmt_num)(at($weapon,"rmax"))]):($fmt_num)(method($weapon,"get","rmax",100)))];
var $scaling = (function(){var out=[];for (var _v9=iter(method($weapon,"get","sc",[])), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $stat = _v11[0]; var $ratio = _v11[1];
out.push(modulo("%s\uff05 %s",[($fmt_num)(times($ratio,100)),at(($stat_text)($stat),0)]));
} return out;}());
var $effects = [];
if(truth((compare(method($weapon,"get","npj",1),1) > 0))){
method($effects,"append",modulo("\u6bcf\u6b21 %d \u53d1",at($weapon,"npj")));
}
if(truth(method($weapon,"get","prc"))){
method($effects,"append",modulo("\u8d2f\u901a %d",at($weapon,"prc")));
}
if(truth(method($weapon,"get","bnc"))){
method($effects,"append",modulo("\u53cd\u5f39 %d",at($weapon,"bnc")));
}
var $extra = ($list)(method($weapon,"get","detail",[]));
if(truth($scaling)){
method($extra,"append",plus("\u4f24\u5bb3\u52a0\u6210  ",method(" / ","join",$scaling)));
}
if(truth($effects)){
method($extra,"append",method("  \u00b7  ","join",$effects));
}
return [$name,method($weapon,"get","ico","iron_sword"),modulo("%s  \u00b7  %s  \u00b7  %d \u7ea7",[$weapon_type,at($weapon,"class_name"),$tier]),method("\n","join",$stats),method("\n","join",$extra)];
return null;
};})(null);
var $starting_gear_details=function($entry){

var _v12=$entry; var $source = _v12[0]; var $gear_id = _v12[1]; var $tier = _v12[2];
if(truth((equal($source,"item")))){
var $item = at(($T).ITEMS,$gear_id);
var $lines = [modulo("\u00a77\u89d2\u8272\u914d\u7f6e\u9053\u5177  \u00d7%d",$tier)];
method($lines,"extend",method(($describe_item)($gear_id),"split","\uff0c"));
return [at($item,0),at($item,7),method("\n","join",$lines)];
}
var _v13=at(($T).WEAPONS,$gear_id); var $name = _v13[0]; var $kind = _v13[1]; var $levels = _v13[2];
var $weapon = at($levels,$tier);
var $lines = [modulo("\u00a77\u89d2\u8272\u914d\u7f6e\u6b66\u5668  \u00b7  %s  \u00b7  %d \u7ea7",[(truth((equal($kind,0)))?"\u8fd1\u6218":"\u8fdc\u7a0b"),$tier]),modulo("\u4f24\u5bb3 %s    \u653b\u51fb\u95f4\u9694 %s \u79d2",[($fmt_num)(method($weapon,"get","dmg",0)),($fmt_num)((method($weapon,"get","cd",30) / $TICKS))]),modulo("\u5c04\u7a0b %d    \u51fb\u9000 %s",[method($weapon,"get","rmax",0),($fmt_num)(method($weapon,"get","kb",0))]),modulo("\u66b4\u51fb %s%%    \u66b4\u51fb\u500d\u7387 \u00d7%s",[($fmt_num)(times(method($weapon,"get","cc",0),100)),($fmt_num)(method($weapon,"get","cdm",2))])];
var $extra = [];
if(truth((compare(method($weapon,"get","npj",1),1) > 0))){
method($extra,"append",modulo("%d \u53d1",at($weapon,"npj")));
}
if(truth(method($weapon,"get","prc"))){
method($extra,"append",modulo("\u8d2f\u901a %d",at($weapon,"prc")));
}
if(truth(method($weapon,"get","bnc"))){
method($extra,"append",modulo("\u53cd\u5f39 %d",at($weapon,"bnc")));
}
if(truth($extra)){
method($lines,"append",method("    ","join",$extra));
}
method($lines,"extend",method($weapon,"get","detail",[]));
return [$name,method($weapon,"get","ico","iron_sword"),method("\n","join",$lines)];
return null;
};
var $character_traits=(function(_d0){return function($cid,$colored){
if ($colored === undefined) $colored = _d0;
if(truth((contains(($roles).TRAITS,$cid)))){
var $traits = at(($roles).TRAITS,$cid);
if(truth($colored)){
return ($list)($traits);
}
return (function(){var out=[];for (var _v14=iter($traits), _v15=0; _v15<_v14.length; _v15++) {
var $line = _v14[_v15];
out.push(method(method(method($line,"replace","\u00a7a",""),"replace","\u00a7c",""),"replace","\u00a7f",""));
} return out;}());
}
var $char = at(($T).CHARS,$cid);
var $traits = (function(){var out=[];for (var _v16=iter(at($char,2)), _v17=0; _v17<_v16.length; _v17++) {
var _v18=_v16[_v17]; var $key = _v18[0]; var $value = _v18[1];
out.push(($describe_effect)($key,$value));
} return out;}());
method($traits,"extend",(function(){var out=[];for (var _v19=iter(at($char,9)), _v20=0; _v20<_v19.length; _v20++) {
var _v21=_v19[_v20]; var $k = _v21[0]; var $v = _v21[1];
out.push(modulo("%s\u6536\u76ca %s%s\uff05",[at(($stat_text)($k),0),(truth((compare($v,0) >= 0))?"+":""),($fmt_num)($v)]));
} return out;}()));
method($traits,"extend",(function(){var out=[];for (var _v22=iter(at($char,3)), _v23=0; _v23<_v22.length; _v23++) {
var _v24=_v22[_v23]; var $key = _v24[0]; var $value = _v24[1]; var $code = _v24[2];
if(truth((!contains(["starting_item","starting_weapon"],$code)))){out.push(($describe_special)($key,$value,$code));}
} return out;}()));
return (function(v){return truth(v)?v:["\u65e0\u5c5e\u6027\u4fee\u6b63"];})((function(){var out=[];for (var _v25=iter($traits), _v26=0; _v26<_v25.length; _v26++) {
var $value = _v25[_v26];
if(truth($value)){out.push($value);}
} return out;}()));
return null;
};})(false);
var $upgrade_text=function($uid,$lvl){

var $u = method(($T).UPGRADES,"get",$uid);
if(truth((!truth($u)))){
return ["",""];
}
var $rec = (function(v){return truth(v)?v:method(at($u,1),"get",1);})(method(at($u,1),"get",$lvl));
if(truth((!truth($rec)))){
return [at($u,0),""];
}
return [at($u,0),method("\uff0c","join",(function(){var out=[];for (var _v27=iter(at($rec,1)), _v28=0; _v28<_v27.length; _v28++) {
var _v29=_v27[_v28]; var $k = _v29[0]; var $v = _v29[1];
out.push(($describe_effect)($k,$v));
} return out;}()))];
return null;
};
var $Stats=pyClass($object);
$Stats.prototype.__init__=function(){
var $self=this;
$self.add = mapping([]);
$self.rules = mapping([]);
$self.temp = mapping([]);
$self.gain = mapping([]);
$self.tags = ($set)();
return null;
};
$Stats.prototype.clear_temp=function(){
var $self=this;
$self.temp = mapping([]);
return null;
};
$Stats.prototype.bump=function($key,$value){
var $self=this;
if(truth((!contains(($attributes).TEXT,$key)))){
throw ($ValueError)(modulo("Unknown player attribute: %s",$key));
}
put(attr($self,"add"),$key,plus(method(attr($self,"add"),"get",$key,0.0),$value));
return null;
};
$Stats.prototype.add_rule=function($key,$value){
var $self=this;
put(($self).rules,$key,plus(method(($self).rules,"get",$key,0.0),$value));
return null;
};
$Stats.prototype.get_raw=function($key){
var $self=this;
return method(attr($self,"add"),"get",$key,0.0);
return null;
};
$Stats.prototype.gain_multiplier=function($key){
var $self=this;
return ($max)(0.0,plus(1.0,(method(($self).gain,"get",$key,0.0) / 100.0)));
return null;
};
$Stats.prototype.get=(function(_d0){return function($key,$bonus){
var $self=this;
if ($bonus === undefined) $bonus = _d0;
if(truth((!contains(($attributes).TEXT,$key)))){
var $amount = plus(plus(plus(method($DEFAULT_STATS,"get",$key,0.0),method(($self).rules,"get",$key,0.0)),method(($self).temp,"get",$key,0.0)),$bonus);
return (truth((equal($key,"weapon_slot")))?($min)($amount,($strikes).ORBIT_SLOTS):$amount);
}
var $base = plus(plus(method(attr($self,"add"),"get",$key,0.0),method(($self).temp,"get",$key,0.0)),$bonus);
return plus(method($DEFAULT_STATS,"get",$key,0.0),times($base,($self.gain_multiplier)($key)));
return null;
};})(0.0);
$Stats.prototype.value=function($key){
var $self=this;
return method($self,"get",$key);
return null;
};
var $Weapon=pyClass($object);
$Weapon.prototype.__init__=function($wid,$lvl){
var $self=this;
var $w = at(($T).WEAPONS,$wid);
$self.wid = $wid;
$self.lvl = ($min)(4,($max)(1,$lvl));
$self.cd = 0.0;
$self.shots = 0;
$self.kills = 0;
var _v30=0.0; $self.distance_walked = _v30; $self.hitless_since = _v30;
$self.attack_at = -1.0;
$self.attack_angle = 0.0;
$self.attack_distance = 0.0;
$self.family = ($strikes.family)($wid);
$self.windup = 0.0;
$self.pending = null;
$self.jab_target = null;
$self.muzzle = 0.0;
$self.name = at($w,0);
var $rec = (function(v){return truth(v)?v:method(at($w,2),"get",1);})(method(at($w,2),"get",($self).lvl));
$self.ico = method($rec,"get","ico","iron_sword");
return null;
};
$Weapon.prototype.rec=function(){
var $self=this;
return (function(v){return truth(v)?v:at(at(at(($T).WEAPONS,($self).wid),2),1);})(method(at(at(($T).WEAPONS,($self).wid),2),"get",($self).lvl));
return null;
};
$Weapon.prototype.cost=function(){
var $self=this;
return method(($self.rec)(),"get","cost",10);
return null;
};
$Weapon.prototype.can_upgrade=function(){
var $self=this;
return (function(v){return truth(v)?(function(v){return truth(v)?(contains(at(at(($T).WEAPONS,($self).wid),2),plus(($self).lvl,1))):v;})((compare(($self).lvl,4) < 0)):v;})((contains(($T).WEAPONS,($self).wid)));
return null;
};
var $Enemy=pyClass($object);
$Enemy.prototype.__init__=function(){
var $self=this;
$self.born_at = 0.0;
$self.marked_until = 0.0;
$self.flash = 0.0;
$self.tooth_slow = 0;
var _v31=0; $self.slow_until = _v31; $self.slow_percent = _v31; $self.charm_until = _v31;
var _v32=0; $self.vulnerable_until = _v32; $self.vulnerability = _v32;
$self.burn_sources = mapping([]);
var _v33=[0,0.0,0.0]; $self.burn_left = _v33[0]; $self.burn_timer = _v33[1]; $self.burn_damage = _v33[2];
$self.cd = 0.0;
$self.hit_cd = 0.0;
$self.state = 0;
$self.timer = 0.0;
$self.aim = 0.0;
$self.spawn_t = 0.0;
$self.neutral = false;
$self.vx = 0.0;
$self.vy = 0.0;
return null;
};
var $Bullet=pyClass($object);
$Bullet.prototype.__init__=function(){
var $self=this;
$self.life = 1.0;
$self.pierce = 0;
$self.bounce = 0;
$self.crit = false;
$self.enemy = false;
$self.hit_targets = null;
var _v34=false; $self.returning = _v34; $self.spent = _v34;
$self.weapon_id = null;
var _v35=null; $self.source_weapon = _v35; $self.construct = _v35; $self.pet_kind = _v35; $self.arrow_stat = _v35;
$self.slow_area = false;
$self.origin = null;
$self.radius = 8.0;
var _v36=0.0; $self.lifesteal = _v36; $self.knockback = _v36;
$self.prd = 0.0;
$self.bnd = 0.0;
return null;
};
var $Gold=pyClass($object);
$Gold.prototype.__init__=function(){
var $self=this;
$self.vx = 0.0;
$self.vy = 0.0;
$self.value = 1;
$self.t = 0.0;
$self.taken = false;
$self.kind = 0;
return null;
};
var $FloatText=pyClass($object);
$FloatText.prototype.__init__=(function(_d0){return function($x,$y,$text,$color){
var $self=this;
if ($color === undefined) $color = _d0;
$self.x = $x;
$self.y = $y;
$self.t = 0.65;
$self.text = $text;
$self.color = $color;
return null;
};})("\u00a7f");
var $Game=pyClass($object);
$Game.prototype.__init__=(function(_d0){return function($seed){
var $self=this;
if ($seed === undefined) $seed = _d0;
$self.rng = ($random.Random)($seed);
$self.challenges = ($progression.RunProgress)();
$self.sound_events = ($set)();
$self.state = "char";
$self.difficulty = 1;
$self.wave = 0;
$self.cleared_wave = 0;
$self.time_left = 0.0;
$self.elapsed = 0.0;
$self.gold = 0;
$self.kills = 0;
$self.level = 0;
$self.xp = 0.0;
$self.next_xp = 16.0;
$self.pending = 0;
$self.total_waves = $WAVE_COUNT;
$self.endless = false;
$self.char_id = null;
$self.character_ids = [];
$self.starter_pool = [];
$self.banned_upgrades = ($set)();
$self.banned_items = ($set)();
$self.wanted_tags = ($set)();
$self.char_name = "";
$self.stats = ($Stats)();
$self.role = mapping([]);
$self.equipment_stats = mapping([]);
$self.weapon_set_counts = mapping([]);
$self.equipment_events = mapping([]);
$self.next_wave_stats = mapping([]);
$self.hp_limit = null;
$self.wave_start_hp = null;
$self.equipment_timers = mapping([]);
$self.interval_gains = mapping([]);
$self.timed_stats = mapping([]);
$self.speed_limit = null;
var _v37=[mapping([]),[]]; $self.item_hit_rules = _v37[0]; $self.item_links = _v37[1];
$self.reroll_tier_bonus = 0;
$self.scheduled_heal = [];
var _v38=[[],[],mapping([]),false]; $self.pets = _v38[0]; $self.decoys = _v38[1]; $self.pet_growth = _v38[2]; $self.doc_aura = _v38[3];
var _v39=[[],[]]; $self.fire_pools = _v39[0]; $self.sticky_hits = _v39[1];
var _v40=[[],[],0]; $self.dig_sites = _v40[0]; $self.fire_trail = _v40[1]; $self.slow_until = _v40[2];
$self.low_hp_activations = ($set)();
$self.deflect = null;
$self.structure_count = 0;
var _v41=[$MAP_W,$MAP_H]; $self.map_w = _v41[0]; $self.map_h = _v41[1];
var _v42=0.0; $self.stand_timer = _v42; $self.pain_timer = _v42; $self.garden_timer = _v42;
var _v43=0; $self.shields = _v43; $self.new_baits = _v43;
$self.tree_time = 10.0;
$self.weapons = [];
$self.items = [];
$self.upgrades_taken = [];
$self.taken_items = mapping([]);
$self.taken_upgrades = ($set)();
$self.enemies = [];
$self.mines = [];
$self.turrets = [];
$self.bullets = [];
$self.golds = [];
$self.gardens = [];
$self.texts = [];
$self.impacts = ($deque)({"maxlen":6});
$self.px = ($MAP_W / 2.0);
$self.py = ($MAP_H / 2.0);
$self.hp = 10.0;
$self.iframe = 0.0;
$self.regen_progress = 0.0;
$self.move_x = 0.0;
$self.move_y = 0.0;
$self.cam_x = 0.0;
$self.cam_y = 0.0;
$self.wave_groups = [];
$self.group_t = 0.0;
$self.spawn_queue = [];
$self.spawn_t = 0.0;
$self.shop = [];
$self.reroll_count = 0;
$self.free_rerolls_used = 0;
$self.choices = [];
$self.pending_levels = 0;
$self.reason = "";
$self.win = false;
$self.boss_wave = 20;
$self.extra_looters = 0;
$self.elite_plan = [];
$self.run_time = 0.0;
$self.notice = "";
$self.notice_t = 0.0;
$self.harvest_timer = 0.0;
$self.dead_boss = 0;
return null;
};})(null);
$Game.prototype.say=(function(_d0){return function($text,$seconds){
var $self=this;
if ($seconds === undefined) $seconds = _d0;
$self.notice = $text;
$self.notice_t = $seconds;
return null;
};})(2.0);
$Game.prototype.stat=(function(_d0){return function($key,$additional){
var $self=this;
if ($additional === undefined) $additional = _d0;
var $value = method(($self).stats,"get",$key,plus(method(($self).equipment_stats,"get",$key,0),$additional));
var $conditional = 0;
for (var _v50=iter(plus(($tuple)(method(($self).role,"get","linked",[])),($self).item_links)), _v51=0; _v51<_v50.length; _v51++) {
var _v52=_v50[_v51]; var $dest = _v52[0]; var $amount = _v52[1]; var $source = _v52[2]; var $unit = _v52[3]; var $permanent = _v52[4];
if(truth((!equal($dest,$key)))){
continue;
}
if(truth((equal($source,"materials")))){
var $base = ($self).gold;
} else {
if(truth((equal($source,"living_enemy")))){
var $base = ($sum)((function(){var out=[];for (var _v44=iter(($self).enemies), _v45=0; _v45<_v44.length; _v45++) {
var $e = _v44[_v45];
out.push((!truth(($e).neutral)));
} return out;}()));
} else {
if(truth((equal($source,"burning_enemy")))){
var $base = ($sum)((function(){var out=[];for (var _v46=iter(($self).enemies), _v47=0; _v47<_v46.length; _v47++) {
var $e = _v46[_v47];
out.push((compare(($e).burn_left,0) > 0));
} return out;}()));
} else {
if(truth((equal($source,"free_weapon_slots")))){
var $base = (method(($self).stats,"get","weapon_slot") - ($len)(($self).weapons));
} else {
if(truth((equal($source,"structure")))){
var $base = ($self).structure_count;
} else {
if(truth((equal($source,"percent_player_missing_health")))){
var $base = ($max)(0,times(100.0,(1.0 - (($self).hp / attr($self,"max_hp")))));
} else {
if(truth((equal($source,"item_bait")))){
var $base = method(($self).taken_items,"get",$source,0);
} else {
if(truth((contains(["common_item","legendary_item"],$source)))){
var $tier = (truth((equal($source,"common_item")))?0:3);
var $base = ($sum)((function(){var out=[];for (var _v48=iter(($self).taken_items), _v49=0; _v49<_v48.length; _v49++) {
var $iid = _v48[_v49];
if(truth((equal(at(at(($T).ITEMS,$iid),1),$tier)))){out.push(1);}
} return out;}()));
} else {
var $bonus = method(($self).equipment_stats,"get",$source,0);
if(truth($permanent)){
var $bonus = ($bonus - method((($self).stats).temp,"get",$source,0));
}
var $base = method(($self).stats,"get",$source,$bonus);
}
}
}
}
}
}
}
}
var $conditional = plus($conditional,($int)((times($base,$amount) / ($float)($unit))));
}
var $moving = ($bool)((function(v){return truth(v)?v:($self).move_y;})(($self).move_x));
if(truth((equal(($self).state,"wave")))){
var $condition = (truth($moving)?"temp_stats_while_moving":"temp_stats_while_not_moving");
for (var _v53=iter(method(($self).equipment_events,"get",$condition,[])), _v54=0; _v54<_v53.length; _v54++) {
var _v55=_v53[_v54]; var $dest = _v55[0]; var $amount = _v55[1]; var $_ = _v55[2];
if(truth((equal($dest,$key)))){
var $conditional = plus($conditional,$amount);
}
}
for (var _v56=iter(method(($self).role,"get",$condition,[])), _v57=0; _v57<_v56.length; _v57++) {
var _v58=_v56[_v57]; var $dest = _v58[0]; var $amount = _v58[1];
if(truth((equal($dest,$key)))){
var $conditional = plus($conditional,$amount);
}
}
for (var _v59=iter(method(($self).role,"get","stats_below_half_health",[])), _v60=0; _v60<_v59.length; _v60++) {
var _v61=_v59[_v60]; var $dest = _v61[0]; var $amount = _v61[1];
if(truth((function(v){return truth(v)?(compare(($self).hp,times(attr($self,"max_hp"),0.5)) < 0):v;})((equal($dest,$key))))){
var $conditional = plus($conditional,$amount);
}
}
}
var $total = plus($value,times($conditional,(($self).stats.gain_multiplier)($key)));
if(truth((function(v){return truth(v)?(contains(["stat_hp_regeneration","stat_lifesteal"],$key)):v;})(($self).doc_aura))){
var $total = times($total,2);
}
return (truth((function(v){return truth(v)?(($self).speed_limit !== null):v;})((equal($key,"stat_speed"))))?($min)($total,($self).speed_limit):$total);
return null;
};})(0);
$Game.prototype._role_event=(function(_d0){return function($event,$temporary){
var $self=this;
if ($temporary === undefined) $temporary = _d0;
var $pairs = ($list)(method(($self).role,"get",$event,[]));
method($pairs,"extend",(function(){var out=[];for (var _v62=iter(method(($self).equipment_events,"get",$event,[])), _v63=0; _v63<_v62.length; _v63++) {
var _v64=_v62[_v63]; var $k = _v64[0]; var $v = _v64[1]; var $_ = _v64[2];
out.push([$k,$v]);
} return out;}()));
for (var _v65=iter($pairs), _v66=0; _v66<_v65.length; _v66++) {
var _v67=_v65[_v66]; var $key = _v67[0]; var $amount = _v67[1];
if(truth($temporary)){
put((($self).stats).temp,$key,plus(method((($self).stats).temp,"get",$key,0),$amount));
} else {
if(truth((contains(($attributes).TEXT,$key)))){
(($self).stats.bump)($key,$amount);
} else {
(($self).stats.add_rule)($key,$amount);
}
}
}
return null;
};})(false);
$Game.prototype._update_loadout=function(){
var $self=this;
var $modifiers = mapping([]);
var $classes = mapping([]);
var $events = mapping([]);
var $sources = (function(){var out=[];for (var _v68=iter(attr($self,"items")), _v69=0; _v69<_v68.length; _v69++) {
var _v70=_v68[_v69]; var $iid = _v70[0]; var $_ = _v70[1];
out.push(method(($T).ITEM_EVENTS,"get",$iid,mapping([])));
} return out;}());
$self.item_links = ($tuple)((function(){var out=[];for (var _v73=iter($sources), _v74=0; _v74<_v73.length; _v74++) {
var $source = _v73[_v74];
for (var _v71=iter(method($source,"get","linked",[])), _v72=0; _v72<_v71.length; _v72++) {
var $record = _v71[_v72];
out.push($record);
}
} return out;}()));
$self.item_hit_rules = ($dict)((function(){var out=[];for (var _v79=iter(["bonus_damage_against_targets_above_hp","bonus_damage_against_targets_below_hp","enemy_percent_damage_taken","gold_on_crit_kill"]), _v80=0; _v80<_v79.length; _v80++) {
var $name = _v79[_v80];
out.push([$name,($tuple)((function(){var out=[];for (var _v77=iter($sources), _v78=0; _v78<_v77.length; _v78++) {
var $source = _v77[_v78];
for (var _v75=iter(method($source,"get",$name,[])), _v76=0; _v76<_v75.length; _v76++) {
var $record = _v75[_v76];
out.push($record);
}
} return out;}()))]);
} return out;}()));
method($sources,"extend",(function(){var out=[];for (var _v81=iter(($self).weapons), _v82=0; _v82<_v81.length; _v82++) {
var $w = _v81[_v82];
out.push(method(($w.rec)(),"get","events",mapping([])));
} return out;}()));
for (var _v86=iter($sources), _v87=0; _v87<_v86.length; _v87++) {
var $source = _v86[_v87];
for (var _v83=iter(method($source,"items")), _v84=0; _v84<_v83.length; _v84++) {
var _v85=_v83[_v84]; var $event = _v85[0]; var $records = _v85[1];
method(method($events,"setdefault",$event,[]),"extend",$records);
}
}
$self.equipment_events = ($dict)((function(){var out=[];for (var _v88=iter(method($events,"items")), _v89=0; _v89<_v88.length; _v89++) {
var _v90=_v88[_v89]; var $event = _v90[0]; var $records = _v90[1];
out.push([$event,($tuple)($records)]);
} return out;}()));
for (var _v93=iter(($self).weapons), _v94=0; _v94<_v93.length; _v94++) {
var $w = _v93[_v94];
for (var _v91=iter(method(($roles).WEAPON_CLASSES,"get",($w).wid,[])), _v92=0; _v92<_v91.length; _v92++) {
var $group = _v91[_v92];
put($classes,$group,plus(method($classes,"get",$group,0),1));
}
}
var $shared = method(($self).stats,"get","all_weapons_count_for_sets");
var $extra = ($int)(method(($self).stats,"get","weapon_set_bonus"));
$self.weapon_set_counts = ($dict)((function(){var out=[];for (var _v95=iter(method($classes,"items")), _v96=0; _v96<_v95.length; _v96++) {
var _v97=_v95[_v96]; var $group = _v97[0]; var $count = _v97[1];
out.push([$group,plus((truth($shared)?($len)(($self).weapons):$count),$extra)]);
} return out;}()));
for (var _v101=iter(method(($self).weapon_set_counts,"items")), _v102=0; _v102<_v101.length; _v102++) {
var _v103=_v101[_v102]; var $group = _v103[0]; var $count = _v103[1];
if(truth((compare($count,2) >= 0))){
for (var _v98=iter(at(at(($roles).CLASS_BONUSES,$group),(($min)($count,6) - 2))), _v99=0; _v99<_v98.length; _v99++) {
var _v100=_v98[_v99]; var $key = _v100[0]; var $amount = _v100[1];
put($modifiers,$key,plus(method($modifiers,"get",$key,0),$amount));
}
}
}
var $totals = [["additional_weapon_effects",($len)(($self).weapons)],["unique_weapon_effects",($len)(($set)((function(){var out=[];for (var _v104=iter(($self).weapons), _v105=0; _v105<_v104.length; _v105++) {
var $w = _v104[_v105];
out.push(($w).wid);
} return out;}())))],["tier_i_weapon_effects",($sum)((function(){var out=[];for (var _v106=iter(($self).weapons), _v107=0; _v107<_v106.length; _v107++) {
var $w = _v106[_v107];
out.push((equal(($w).lvl,1)));
} return out;}()))],["tier_iv_weapon_effects",($sum)((function(){var out=[];for (var _v108=iter(($self).weapons), _v109=0; _v109<_v108.length; _v109++) {
var $w = _v108[_v109];
out.push((equal(($w).lvl,4)));
} return out;}()))]];
for (var _v116=iter($totals), _v117=0; _v117<_v116.length; _v117++) {
var _v118=_v116[_v117]; var $event = _v118[0]; var $count = _v118[1];
var $pairs = ($list)(method(($self).role,"get",$event,[]));
method($pairs,"extend",(function(){var out=[];for (var _v110=iter(method(($self).equipment_events,"get",$event,[])), _v111=0; _v111<_v110.length; _v111++) {
var _v112=_v110[_v111]; var $key = _v112[0]; var $amount = _v112[1]; var $_ = _v112[2];
out.push([$key,$amount]);
} return out;}()));
for (var _v113=iter($pairs), _v114=0; _v114<_v113.length; _v114++) {
var _v115=_v113[_v114]; var $key = _v115[0]; var $amount = _v115[1];
put($modifiers,$key,plus(method($modifiers,"get",$key,0),times($count,$amount)));
}
}
$self.equipment_stats = $modifiers;
var $reflectors = (function(){var out=[];for (var _v119=iter(($self).weapons), _v120=0; _v120<_v119.length; _v120++) {
var $w = _v119[_v120];
if(truth((contains(($w.rec)(),"deflect")))){out.push(at(($w.rec)(),"deflect"));}
} return out;}());
$self.deflect = (truth($reflectors)?($max)($reflectors):null);
$self.structure_count = ($sum)((function(){var out=[];for (var _v123=iter(method(($self).taken_items,"items")), _v124=0; _v124<_v123.length; _v124++) {
var _v125=_v123[_v124]; var $iid = _v125[0]; var $n = _v125[1];
if(truth((function(v){return truth(v)?v:(function(){for (var _v121=iter(method(($T).ITEM_EVENTS,"get",$iid,mapping([]))), _v122=0; _v122<_v121.length; _v122++) {
var $effect = _v121[_v122];
if(truth((function(v){return truth(v)?v:(contains(["effect_landmines","effect_garden","effect_tyler"],$effect));})(method($effect,"startswith","effect_turret"))))return true;
} return false;}());})((contains(["item_pocket_factory","item_wandering_bot"],$iid))))){out.push($n);}
} return out;}()));
$self.structure_count = plus(($self).structure_count,($sum)((function(){var out=[];for (var _v126=iter(($self).weapons), _v127=0; _v127<_v126.length; _v127++) {
var $w = _v126[_v127];
out.push((contains(["weapon_wrench","weapon_screwdriver","weapon_pruner"],($w).wid)));
} return out;}())));
$self.hp = ($min)(($self).hp,attr($self,"max_hp"));
(($self).challenges.sample)($self);
return null;
};
$Game.prototype.capped=function($key,$cap_key,$default_cap){
var $self=this;
var $cap = (truth($cap_key)?($self.stat)($cap_key):0.0);
if(truth((compare($cap,0) <= 0))){
var $cap = $default_cap;
}
return ($min)(($self.stat)($key),$cap);
return null;
};
Object.defineProperty($Game.prototype,"max_hp",{get:function(){
var $self=this;
var $value = ($self.stat)("stat_max_hp");
return ($max)(1.0,(truth((($self).hp_limit !== null))?($min)($value,($self).hp_limit):$value));
return null;
}});
Object.defineProperty($Game.prototype,"move_speed",{get:function(){
var $self=this;
return ($max)(40.0,times($PLAYER_BASE_SPEED,plus(1.0,(($self.stat)("stat_speed") / 100.0))));
return null;
}});
$Game.prototype.armor=function(){
var $self=this;
return ($self.stat)("stat_armor");
return null;
};
$Game.prototype.character_list=function(){
var $self=this;
var $out = [];
for (var _v128=iter($CHARACTER_ROSTER), _v129=0; _v129<_v128.length; _v129++) {
var $cid = _v128[_v129];
var $c = at(($T).CHARS,$cid);
method($out,"append",[$cid,at($c,0),(truth(at($c,8))?1:0),at($c,2),($len)(at($c,4))]);
}
return $out;
return null;
};
$Game.prototype.prepare_characters=function($characters){
var $self=this;
var $ids = (truth(($isinstance)($characters,[$tuple,$list]))?($tuple)($characters):[$characters]);
if(truth((function(v){return truth(v)?v:(function(){for (var _v130=iter($ids), _v131=0; _v131<_v130.length; _v131++) {
var $cid = _v130[_v131];
if(truth((!contains($CHARACTER_ROSTER,$cid))))return true;
} return false;}());})((!truth((compare(1,($len)($ids)) <= 0 && compare(($len)($ids),$MAX_FUSION) <= 0)))))){
return false;
}
var _v132=[($self).rng,($self).difficulty]; var $rng = _v132[0]; var $difficulty = _v132[1];
($self.__init__)();
var _v133=[$rng,$difficulty]; $self.rng = _v133[0]; $self.difficulty = _v133[1];
$self.character_ids = $ids;
$self.char_id = at($ids,0);
$self.char_name = at(at(($T).CHARS,($self).char_id),0);
for (var _v151=iter($ids), _v152=0; _v152<_v151.length; _v152++) {
var $cid = _v151[_v152];
var $c = at(($T).CHARS,$cid);
method(($self).banned_upgrades,"update",method(($roles).BANNED_UPGRADES,"get",$cid,[]));
method(($self).banned_items,"update",at($c,6));
method(($self).wanted_tags,"update",at($c,7));
for (var _v134=iter(at($c,4)), _v135=0; _v135<_v134.length; _v135++) {
var $wid = _v134[_v135];
if(truth((function(v){return truth(v)?(!contains(($self).starter_pool,$wid)):v;})((contains(($T).WEAPONS,$wid))))){
method(($self).starter_pool,"append",$wid);
}
}
for (var _v139=iter(method(at(($roles).RULES,$cid),"items")), _v140=0; _v140<_v139.length; _v140++) {
var _v141=_v139[_v140]; var $event = _v141[0]; var $records = _v141[1];
if(truth((equal($event,"start_tiers")))){
var $tiers = method(($self).role,"setdefault",$event,mapping([]));
for (var _v136=iter(method($records,"items")), _v137=0; _v137<_v136.length; _v137++) {
var _v138=_v136[_v137]; var $wid = _v138[0]; var $tier = _v138[1];
put($tiers,$wid,($max)(method($tiers,"get",$wid,0),$tier));
}
} else {
if(truth((equal($event,"specialty")))){
method(method(($self).role,"setdefault","specialties",[]),"append",$records);
} else {
method(method(($self).role,"setdefault",$event,[]),"extend",$records);
}
}
}
for (var _v142=iter(at($c,3)), _v143=0; _v143<_v142.length; _v143++) {
var _v144=_v142[_v143]; var $key = _v144[0]; var $value = _v144[1]; var $effect = _v144[2];
if(truth((equal($effect,"equipment_rule")))){
if(truth((contains(["min_weapon_tier","max_weapon_tier","max_melee_weapons","max_ranged_weapons","weapon_slot_upgrades","dodge_cap"],$key)))){
put((($self).stats).rules,$key,$value);
} else {
(($self).stats.add_rule)($key,$value);
}
} else {
if(truth((function(v){return truth(v)?(equal($key,"weapon_slot")):v;})((contains(["effect_max_weapons","effect_no_weapons"],$effect))))){
(($self).stats.add_rule)($key,($value - at($DEFAULT_STATS,$key)));
}
}
}
for (var _v145=iter(at($c,2)), _v146=0; _v146<_v145.length; _v146++) {
var _v147=_v145[_v146]; var $key = _v147[0]; var $value = _v147[1];
(($self).stats.bump)($key,$value);
}
for (var _v148=iter(at($c,9)), _v149=0; _v149<_v148.length; _v149++) {
var _v150=_v148[_v149]; var $key = _v150[0]; var $value = _v150[1];
put((($self).stats).gain,$key,plus(method((($self).stats).gain,"get",$key,0.0),$value));
}
}
if(truth((function(v){return truth(v)?v:(contains($ids,"character_one_arm"));})((contains($ids,"character_baby"))))){
put((($self).stats).rules,"weapon_slot",(1 - at($DEFAULT_STATS,"weapon_slot")));
}
if(truth((contains($ids,"character_bull")))){
put((($self).stats).rules,"weapon_slot",(-at($DEFAULT_STATS,"weapon_slot")));
}
if(truth((function(v){return truth(v)?v:(contains($ids,"character_bull"));})((contains($ids,"character_one_arm"))))){
put((($self).stats).rules,"weapon_slot_upgrades",0);
}
for (var _v155=iter(($self.starting_gear)()), _v156=0; _v156<_v155.length; _v156++) {
var _v157=_v155[_v156]; var $kind = _v157[0]; var $gear_id = _v157[1]; var $tier_or_count = _v157[2];
if(truth((equal($kind,"item")))){
for (var _v153=iter(($range)($tier_or_count)), _v154=0; _v154<_v153.length; _v154++) {
var $_ = _v153[_v154];
($self._add_item)($gear_id);
}
} else {
($self._add_weapon)($gear_id,$tier_or_count);
}
}
return true;
return null;
};
$Game.prototype.starting_gear=function(){
var $self=this;
return (function(){var out=[];for (var _v160=iter(($self).character_ids), _v161=0; _v161<_v160.length; _v161++) {
var $cid = _v160[_v161];
for (var _v158=iter(($starting_gear)($cid)), _v159=0; _v159<_v158.length; _v159++) {
var $entry = _v158[_v159];
out.push($entry);
}
} return out;}());
return null;
};
$Game.prototype.start_run=(function(_d0){return function($char_id,$start_weapon){
var $self=this;
if ($start_weapon === undefined) $start_weapon = _d0;
if(truth(($self.prepare_characters)($char_id))){
($self.start_prepared_run)($start_weapon);
}
return null;
};})(null);
$Game.prototype.start_prepared_run=(function(_d0){return function($start_weapon){
var $self=this;
if ($start_weapon === undefined) $start_weapon = _d0;
$self.start_weapon = $start_weapon;
if(truth($start_weapon)){
var $selected = (truth((!truth(($isinstance)($start_weapon,[$tuple,$list]))))?[$start_weapon]:$start_weapon);
for (var _v162=iter(slicePy($selected,null,($self.start_choice_count)(),null)), _v163=0; _v163<_v162.length; _v163++) {
var $wid = _v162[_v163];
if(truth((contains(($self).starter_pool,$wid)))){
($self._add_weapon)($wid,($self.start_tier)($wid));
}
}
}
var $scale = ($max)(($VIEW_W / $MAP_W),($VIEW_H / $MAP_H),plus(1,(($self.stat)("map_size") / 100.0)));
$self.map_w = ($round)(times($MAP_W,$scale));
$self.map_h = ($round)(times($MAP_H,$scale));
$self.hp = attr($self,"max_hp");
$self.state = "wave";
$self.wave = 0;
$self.gold = 0;
$self.kills = 0;
$self.level = 0;
$self.xp = 0.0;
$self.next_xp = 16.0;
$self.pending = 0;
$self.pending_levels = 0;
$self.elite_plan = ($self._build_elite_plan)();
$self.next_xp = ($self._xp_threshold)();
($self._apply_difficulty)();
($self.next_wave)();
return null;
};})(null);
$Game.prototype._apply_difficulty=function(){
var $self=this;
var $fx = (truth(($hasattr)($T,"DIFFS"))?at(method(($T).DIFFS,"get",($self).difficulty,["",mapping([])]),1):mapping([]));
$self.danger = $fx;
return null;
};
$Game.prototype._build_elite_plan=function(){
var $self=this;
var $d = ($self).difficulty;
var $nb = (truth((compare($d,2) < 0))?0:(truth((compare($d,4) < 0))?1:3));
var $plan = [];
if(truth((function(v){return truth(v)?v:(!truth(($T).ELITES));})((compare($nb,0) <= 0)))){
return $plan;
}
var $base = 10;
for (var _v164=iter(($range)($nb)), _v165=0; _v165<_v164.length; _v165++) {
var $i = _v164[_v165];
if(truth((equal($i,0)))){
var $w = (($self).rng.randint)(plus($base,1),plus($base,2));
} else {
if(truth((equal($i,1)))){
var $w = (($self).rng.randint)(plus($base,4),plus($base,5));
} else {
var $w = (($self).rng.randint)(plus($base,7),plus($base,8));
}
}
method($plan,"append",[$w,(($self).rng.choice)(($list)(($T).ELITES))]);
}
return $plan;
return null;
};
$Game.prototype._boss_ids=function(){
var $self=this;
if(truth((!truth(($T).BOSSES)))){
return [];
}
var $nb = (truth((compare(($self).difficulty,5) >= 0))?2:1);
var $pool = ($list)(($T).BOSSES);
(($self).rng.shuffle)($pool);
return slicePy($pool,null,$nb,null);
return null;
};
$Game.prototype.start_tier=function($wid){
var $self=this;
return method(method(($self).role,"get","start_tiers",mapping([])),"get",$wid,($min)(at(at(($T).WEAPONS,$wid),2)));
return null;
};
$Game.prototype.start_choice_count=function(){
var $self=this;
return plus(1,($int)(($self.stat)("extra_starting_weapon_choices")));
return null;
};
$Game.prototype.start_weapon_options=(function(_d0){return function($picked){
var $self=this;
if ($picked === undefined) $picked = _d0;
if(truth((compare(($len)($picked),($min)(($self.weapon_slots_free)(),($self.start_choice_count)())) >= 0))){
return [];
}
return (function(){var out=[];for (var _v166=iter(($self).starter_pool), _v167=0; _v167<_v166.length; _v167++) {
var $wid = _v166[_v167];
if(truth(($self._weapon_allowed)($wid,($self.start_tier)($wid),undefined,$picked))){out.push($wid);}
} return out;}());
return null;
};})([]);
$Game.prototype._weapon_allowed=(function(_d0,_d1){return function($wid,$lvl,$combine,$picked){
var $self=this;
if ($combine === undefined) $combine = _d0;
if ($picked === undefined) $picked = _d1;
var $ranged = at(at(($T).WEAPONS,$wid),1);
if(truth(($self.stat)((truth($ranged)?"no_ranged_weapons":"no_melee_weapons")))){
return false;
}
if(truth((compare($lvl,plus(1,($self.stat)("min_weapon_tier"))) < 0))){
return false;
}
var $ceiling = ($self.stat)("max_weapon_tier");
if(truth((function(v){return truth(v)?(compare($lvl,plus($ceiling,1)) > 0):v;})($ceiling))){
return false;
}
if(truth($combine)){
return true;
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(function(){for (var _v168=iter(($self).weapons), _v169=0; _v169<_v168.length; _v169++) {
var $w = _v168[_v169];
if(truth((equal(($w).wid,$wid))))return true;
} return false;}());})((contains($picked,$wid))):v;})(($self.stat)("no_duplicate_weapons")))){
return false;
}
var $limit = ($self.stat)((truth($ranged)?"max_ranged_weapons":"max_melee_weapons"));
return (function(v){return truth(v)?v:(compare(plus(($sum)((function(){var out=[];for (var _v170=iter(($self).weapons), _v171=0; _v171<_v170.length; _v171++) {
var $w = _v170[_v171];
out.push((equal(at(at(($T).WEAPONS,($w).wid),1),$ranged)));
} return out;}())),($sum)((function(){var out=[];for (var _v172=iter($picked), _v173=0; _v173<_v172.length; _v173++) {
var $w = _v172[_v173];
out.push((equal(at(at(($T).WEAPONS,$w),1),$ranged)));
} return out;}()))),$limit) < 0);})((!truth($limit)));
return null;
};})(false,[]);
$Game.prototype._add_weapon=(function(_d0){return function($wid,$lvl){
var $self=this;
if ($lvl === undefined) $lvl = _d0;
if(truth((!contains(($T).WEAPONS,$wid)))){
return null;
}
if(truth((compare(($len)(($self).weapons),($int)(($self.stat)("weapon_slot"))) >= 0))){
return null;
}
var $levels = at(at(($T).WEAPONS,$wid),2);
if(truth((!contains($levels,$lvl)))){
var $lvl = ($min)($levels);
}
if(truth((!truth(($self._weapon_allowed)($wid,$lvl))))){
return null;
}
var $w = ($Weapon)($wid,$lvl);
method(($self).weapons,"append",$w);
($self._weapon_bonuses)($w,1);
($self._update_loadout)();
return $w;
return null;
};})(1);
$Game.prototype._weapon_bonuses=function($w,$sign){
var $self=this;
for (var _v174=iter(method(($w.rec)(),"get","rules",[])), _v175=0; _v175<_v174.length; _v175++) {
var _v176=_v174[_v175]; var $key = _v176[0]; var $amount = _v176[1];
(($self).stats.add_rule)($key,times($sign,$amount));
}
for (var _v177=iter(method(($w.rec)(),"get","bonuses",[])), _v178=0; _v178<_v177.length; _v178++) {
var _v179=_v177[_v178]; var $key = _v179[0]; var $amount = _v179[1];
(($self).stats.bump)($key,times($sign,$amount));
}
return null;
};
$Game.prototype._can_add_item=(function(_d0){return function($iid,$offered){
var $self=this;
if ($offered === undefined) $offered = _d0;
var $item = method(($T).ITEMS,"get",$iid);
return (function(v){return truth(v)?(function(v){return truth(v)?v:(compare(plus(method(($self).taken_items,"get",$iid,0),$offered),at($item,6)) < 0);})((compare(at($item,6),0) <= 0)):v;})(($item !== null));
return null;
};})(0);
$Game.prototype._add_item=function($iid){
var $self=this;
if(truth((!truth(($self._can_add_item)($iid))))){
return false;
}
var $it = at(($T).ITEMS,$iid);
if(truth((equal($iid,"item_axolotl")))){
($equipment.swap_stats)($self);
}
if(truth((equal($iid,"item_shackles")))){
$self.speed_limit = ($self.stat)("stat_speed");
}
if(truth((equal($iid,"item_handcuffs")))){
$self.hp_limit = attr($self,"max_hp");
}
for (var _v180=iter(at($it,5)), _v181=0; _v181<_v180.length; _v181++) {
var _v182=_v180[_v181]; var $k = _v182[0]; var $v = _v182[1]; var $effect = _v182[2];
if(truth((equal($effect,"equipment_rule")))){
(($self).stats.add_rule)($k,$v);
}
}
for (var _v183=iter(at($it,4)), _v184=0; _v184<_v183.length; _v184++) {
var _v185=_v183[_v184]; var $k = _v185[0]; var $v = _v185[1];
(($self).stats.bump)($k,$v);
}
for (var _v186=iter(at($it,8)), _v187=0; _v187<_v186.length; _v187++) {
var _v188=_v186[_v187]; var $k = _v188[0]; var $v = _v188[1];
put((($self).stats).gain,$k,plus(method((($self).stats).gain,"get",$k,0.0),$v));
}
for (var _v189=iter(method(method(($T).ITEM_EVENTS,"get",$iid,mapping([])),"get","stats_next_wave",[])), _v190=0; _v190<_v189.length; _v190++) {
var _v191=_v189[_v190]; var $key = _v191[0]; var $amount = _v191[1]; var $_ = _v191[2];
put(($self).next_wave_stats,$key,plus(method(($self).next_wave_stats,"get",$key,0),$amount));
}
for (var _v192=iter(at($it,5)), _v193=0; _v193<_v192.length; _v193++) {
var _v194=_v192[_v193]; var $key = _v194[0]; var $amount = _v194[1]; var $code = _v194[2];
if(truth((equal($key,"hp_start_next_wave")))){
$self.wave_start_hp = $amount;
}
}
method(attr($self,"items"),"append",[$iid,at($it,2)]);
put(($self).taken_items,$iid,plus(method(($self).taken_items,"get",$iid,0),1));
if(truth((equal($iid,"item_bait")))){
$self.new_baits = plus(($self).new_baits,1);
}
if(truth((equal($iid,"item_lure")))){
$self.extra_looters = plus(($self).extra_looters,2);
}
if(truth(at($it,3))){
method((($self).stats).tags,"update",at($it,3));
}
($self._update_loadout)();
return true;
return null;
};
$Game.prototype.weapon_slots_free=function(){
var $self=this;
return (($int)(($self.stat)("weapon_slot")) - ($len)(($self).weapons));
return null;
};
$Game.prototype.combine_candidate=(function(_d0){return function($wid,$lvl,$exclude){
var $self=this;
if ($exclude === undefined) $exclude = _d0;
if(truth(($self.stat)("lock_current_weapons"))){
return null;
}
for (var _v195=iter(($self).weapons), _v196=0; _v196<_v195.length; _v196++) {
var $w = _v195[_v196];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?($self._weapon_allowed)($wid,plus($lvl,1),true):v;})(($w.can_upgrade)()):v;})((equal(($w).lvl,$lvl))):v;})((equal(($w).wid,$wid))):v;})(($w !== $exclude)))){
return $w;
}
}
return null;
return null;
};})(null);
$Game.prototype.combine_weapons=function($wid,$lvl){
var $self=this;
var $w = ($self.combine_candidate)($wid,$lvl);
if(truth((!truth($w)))){
return false;
}
($self._upgrade_weapon)($w);
return true;
return null;
};
$Game.prototype.equipped_merge_partner=function($weapon){
var $self=this;
if(truth((function(v){return truth(v)?(contains(($self).weapons,$weapon)):v;})((equal(($self).state,"shop"))))){
return ($self.combine_candidate)(($weapon).wid,($weapon).lvl,$weapon);
}
return null;
return null;
};
$Game.prototype.merge_equipped=function($weapon){
var $self=this;
var $partner = ($self.equipped_merge_partner)($weapon);
if(truth(($partner === null))){
return false;
}
($self._weapon_bonuses)($partner,-1);
method(($self).weapons,"remove",$partner);
($self._upgrade_weapon)($weapon);
return true;
return null;
};
$Game.prototype._upgrade_weapon=function($w){
var $self=this;
method(($self).sound_events,"add","combine");
($self._weapon_bonuses)($w,-1);
$w.lvl = plus(($w).lvl,1);
($self._weapon_bonuses)($w,1);
($self._update_loadout)();
var $rec = ($w.rec)();
$w.ico = method($rec,"get","ico",($w).ico);
($self.say)(modulo("\u6b66\u5668\u5347\u7ea7\uff1a%s %d \u7ea7",[($w).name,($w).lvl]));
return null;
};
$Game.prototype.can_enter_endless=function(){
var $self=this;
return (function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?(equal(($self).wave,($self).total_waves)):v;})((!truth(($self).endless))):v;})(($self).win):v;})((equal(($self).state,"over")));
return null;
};
$Game.prototype.enter_endless=function(){
var $self=this;
if(truth((!truth(($self.can_enter_endless)())))){
return false;
}
$self.endless = true;
$self.win = false;
$self.reason = "";
method(($self).sound_events,"add","select");
($self.open_levelup)();
return true;
return null;
};
$Game.prototype.next_wave=function(){
var $self=this;
if(truth((function(v){return truth(v)?(compare(($self).wave,($self).total_waves) >= 0):v;})((!truth(($self).endless))))){
($self.finish)(true);
return null;
}
$self.wave = plus(($self).wave,1);
$self.dead_boss = 0;
method(($self).sound_events,"add","wave");
$self.state = "wave";
(($self).stats.clear_temp)();
method((($self).stats).temp,"update",($self).next_wave_stats);
$self.next_wave_stats = mapping([]);
method(($self).equipment_timers,"clear");
method(($self).interval_gains,"clear");
method(attr($self,"timed_stats"),"clear");
$self.scheduled_heal = [];
$self.shields = ($int)(($self.stat)("hit_protection"));
var _v197=0.0; $self.pain_timer = _v197; $self.stand_timer = _v197; $self.garden_timer = _v197;
var $template = ($self).wave;
if(truth((compare($template,($self).total_waves) > 0))){
var $template = plus((($self).total_waves - 4),modulo(((($self).wave - ($self).total_waves) - 1),5));
}
var $wdef = at(($T).WAVES,($template - 1));
$self.time_left = ($float)(at($wdef,"dur"));
$self.elapsed = 0.0;
($self).challenges.healed = 0.0;
$self.group_t = 0.0;
$self.spawn_queue = [];
$self.spawn_t = 0.0;
$self.enemies = [];
$self.mines = [];
$self.turrets = [];
$self.bullets = [];
method(($self).impacts,"clear");
$self.enemies_target = ($float)(method($wdef,"get","max",100));
$self.wave_groups = ($self._wave_groups)($wdef,$template);
$self.px = (($self).map_w / 2.0);
$self.py = (($self).map_h / 2.0);
$self.cam_x = ((($self).map_w - $VIEW_W) / 2.0);
$self.cam_y = ((($self).map_h - $VIEW_H) / 2.0);
$self.tree_time = (truth(($self.stat)("trees_start_wave"))?0:10.0);
for (var _v198=iter(($range)(($self).new_baits)), _v199=0; _v199<_v198.length; _v199++) {
var $_ = _v198[_v199];
($self._add_bait_group)(2,1,3,7,8);
}
$self.new_baits = 0;
var $baits = method(($self).taken_items,"get","item_bait",0);
if(truth((function(v){return truth(v)?$baits:v;})(($self.stat)("upgraded_baits")))){
var $groups = ($max)(1,floorDiv($baits,10));
var $size = plus(1,floorDiv($baits,15));
for (var _v200=iter(($range)($groups)), _v201=0; _v201<_v200.length; _v201++) {
var $i = _v200[_v201];
($self._add_bait_group)(($max)(15,plus(1,floorDiv(times($i,50),$groups))),999,(($self).rng.randint)(6,8),$size,times(2,$size));
}
}
($structures.deploy)($self);
($pets.deploy)($self);
($equipment.start_wave)($self);
if(truth((compare(($self).wave,1) > 0))){
var $interest = ($self.stat)("gain_pct_gold_start_wave");
$self.gold = ($max)(0,plus(($self).gold,($int)((times(($self).gold,$interest) / 100.0))));
}
$self.iframe = 1.0;
$self.regen_progress = 0.0;
for (var _v203=iter(($self).weapons), _v204=0; _v204<_v203.length; _v204++) {
var $w = _v203[_v204];
$w.cd = (($self).rng.uniform)(0.0,0.5);
$w.kills = 0;
var _v202=0.0; $w.distance_walked = _v202; $w.hitless_since = _v202;
$w.attack_at = -1.0;
$w.pending = null;
$w.jab_target = null;
}
$self.hp = ($min)(attr($self,"max_hp"),($self).hp);
if(truth((compare(($self).wave,1) > 0))){
$self.hp = attr($self,"max_hp");
}
if(truth((($self).wave_start_hp !== null))){
$self.hp = ($max)(1,($min)(($self).hp,($self).wave_start_hp));
$self.wave_start_hp = null;
} else {
if(truth(($self.stat)("hp_start_wave"))){
$self.hp = ($max)(1,times(attr($self,"max_hp"),plus(1.0,(($self.stat)("hp_start_wave") / 100.0))));
}
}
for (var _v205=iter(($range)(($self).extra_looters)), _v206=0; _v206<_v205.length; _v206++) {
var $_ = _v205[_v206];
method(($self).spawn_queue,"append",mapping([["eid","looter"],["n",1],["edge",true]]));
}
$self.extra_looters = 0;
if(truth(method(($self).taken_items,"get","item_lifeform_scanner"))){
var $future = (function(){var out=[];for (var _v207=iter(($self).elite_plan), _v208=0; _v208<_v207.length; _v208++) {
var $pair = _v207[_v208];
if(truth((function(v){return truth(v)?(at($pair,1) !== null):v;})((compare(at($pair,0),($self).wave) >= 0)))){out.push($pair);}
} return out;}());
if(truth($future)){
var $pair = ($min)($future);
put(($self).elite_plan,method(($self).elite_plan,"index",$pair),[at($pair,0),null]);
($equipment.change_item)($self,"item_lifeform_scanner","item_used_lifeform_scanner");
}
}
for (var _v209=iter(($self).elite_plan), _v210=0; _v210<_v209.length; _v210++) {
var _v211=_v209[_v210]; var $wv = _v211[0]; var $eid = _v211[1];
if(truth((equal($wv,($self).wave)))){
if(truth(($eid === null))){
var $units = [["baby_alien",4,8,1.0,0.0]];
var $group = [1,1,9,4,0,1,-1,true,true,false,false,false,true,false,false,false,0,99,0,9999,$units];
method(($self).wave_groups,"append",mapping([["g",$group],["done",false],["next",0],["left",at($group,2)]]));
} else {
method(($self).spawn_queue,"append",mapping([["eid",$eid],["n",1],["elite",1]]));
}
}
}
if(truth((equal($template,($self).total_waves)))){
for (var _v212=iter(($self._boss_ids)()), _v213=0; _v213<_v212.length; _v213++) {
var $eid = _v212[_v213];
method(($self).spawn_queue,"append",mapping([["eid",$eid],["n",1],["boss",1]]));
}
}
$self.pending_levels = 0;
($self.say)(modulo("\u7b2c %d \u6ce2",($self).wave),1.4);
($self._start_harvest_growth)();
return null;
};
$Game.prototype._start_harvest_growth=function(){
var $self=this;
if(truth((compare(($self).wave,1) <= 0))){
return null;
}
var $h = ($self.stat)("stat_harvesting");
if(truth((compare($h,0) > 0))){
var $growth = (function(v){return truth(v)?v:5.0;})(($self.stat)("harvesting_growth"));
(($self).stats.bump)("stat_harvesting",($math.ceil)((times($h,$growth) / 100.0)));
}
return null;
};
$Game.prototype._eligible_group=function($g,$template){
var $self=this;
var _v214=$g; var $chance = _v214[0]; var $timing = _v214[1]; var $repeat = _v214[2]; var $interval = _v214[3]; var $reduce = _v214[4]; var $min_interval = _v214[5]; var $area = _v214[6]; var $edge = _v214[7]; var $together = _v214[8]; var $vert = _v214[9]; var $neutral = _v214[10]; var $boss = _v214[11]; var $horde = _v214[12]; var $loot = _v214[13]; var $p_elite = _v214[14]; var $p_horde = _v214[15]; var $minwave = _v214[16]; var $maxwave = _v214[17]; var $mindiff = _v214[18]; var $maxdiff = _v214[19]; var $units = _v214[20];
if(truth((!truth((compare($minwave,$template) <= 0 && compare($template,$maxwave) <= 0))))){
return false;
}
if(truth((!truth((compare($mindiff,($self).difficulty) <= 0 && compare(($self).difficulty,$maxdiff) <= 0))))){
return false;
}
return true;
return null;
};
$Game.prototype._add_bait_group=function($timing,$repeats,$interval,$low,$high){
var $self=this;
var $units = [["lamprey",$low,$high,1.0,0.0]];
var $group = [1.0,$timing,$repeats,$interval,0,1,-1,false,false,false,false,false,false,false,false,false,0,99,0,9999,$units];
method(($self).wave_groups,"append",mapping([["g",$group],["done",false],["next",0],["left",$repeats]]));
return null;
};
$Game.prototype._wave_groups=function($wdef,$template){
var $self=this;
var $groups = [];
for (var _v215=iter(($itertools.chain)(at($wdef,"groups"),($T).ALL_GROUPS)), _v216=0; _v216<_v215.length; _v216++) {
var $g = _v215[_v216];
if(truth((!truth(($self._eligible_group)($g,$template))))){
continue;
}
method($groups,"append",mapping([["g",$g],["elapsed",0.0],["done",false],["next",0.0],["left",at($g,2)]]));
}
return $groups;
return null;
};
$Game.prototype._spawn_from_group=function($grp){
var $self=this;
var $g = at($grp,"g");
var _v217=$g; var $chance = _v217[0]; var $timing = _v217[1]; var $repeat = _v217[2]; var $interval = _v217[3]; var $reduce = _v217[4]; var $min_interval = _v217[5]; var $area = _v217[6]; var $edge = _v217[7]; var $together = _v217[8]; var $vert = _v217[9]; var $neutral = _v217[10]; var $boss = _v217[11]; var $horde = _v217[12]; var $loot = _v217[13]; var $p_elite = _v217[14]; var $p_horde = _v217[15]; var $minwave = _v217[16]; var $maxwave = _v217[17]; var $mindiff = _v217[18]; var $maxdiff = _v217[19]; var $units = _v217[20];
if(truth($loot)){
var $chance = times($chance,plus(1,(($self.stat)("loot_alien_chance") / 100.0)));
}
if(truth((function(v){return truth(v)?(compare((($self).rng.random)(),$chance) > 0):v;})((compare($chance,1.0) < 0)))){
return null;
}
for (var _v220=iter($units), _v221=0; _v221<_v220.length; _v221++) {
var _v222=_v220[_v221]; var $eid = _v222[0]; var $mn = _v222[1]; var $mx = _v222[2]; var $u_chance = _v222[3]; var $dist = _v222[4];
if(truth((!contains(($T).ENEMIES,$eid)))){
continue;
}
var $n = (($self).rng.randint)(($int)($mn),($int)($mx));
if(truth($neutral)){
var $n = plus($n,($int)(($self.stat)("trees")));
} else {
if(truth((!truth($loot)))){
var $n = ($max)(1.0,times($n,plus(1.0,(($self.stat)("number_of_enemies") / 100.0))));
}
}
var $total = times($n,$u_chance);
var $count = ($int)(($math.floor)($total));
if(truth((compare((($self).rng.random)(),($total - $count)) <= 0))){
var $count = plus($count,1);
}
for (var _v218=iter(($range)(($max)(0,$count))), _v219=0; _v219<_v218.length; _v219++) {
var $_ = _v218[_v219];
method(($self).spawn_queue,"append",mapping([["eid",$eid],["n",1],["edge",$edge],["dist",$dist],["neutral",$neutral]]));
}
}
return null;
};
$Game.prototype.spawn_enemy=(function(_d0,_d1,_d2){return function($eid,$edge,$dist_extra,$wave_scale){
var $self=this;
if ($edge === undefined) $edge = _d0;
if ($dist_extra === undefined) $dist_extra = _d1;
if ($wave_scale === undefined) $wave_scale = _d2;
var $base = (truth((equal($eid,"tree")))?$TREE_STATS:method(($T).ENEMIES,"get",$eid));
if(truth((function(v){return truth(v)?v:(compare(($len)(($self).enemies),($int)(($self).enemies_target)) >= 0);})((!truth($base))))){
return null;
}
var _v223=$base; var $name = _v223[0]; var $hp0 = _v223[1]; var $hp_g = _v223[2]; var $spd = _v223[3]; var $spdr = _v223[4]; var $dmg0 = _v223[5]; var $dmg_g = _v223[6]; var $value = _v223[7]; var $kbres = _v223[8]; var $armor = _v223[9]; var $armor_g = _v223[10]; var $basedrop = _v223[11]; var $itemdrop = _v223[12]; var $elite = _v223[13]; var $boss = _v223[14]; var $ai = _v223[15]; var $hp_show = _v223[16];
var $e = ($Enemy)();
$e.born_at = ($self).elapsed;
$e.eid = $eid;
$e.elite = $elite;
$e.boss = $boss;
var $w = ($max)(1,($self).wave);
var $danger_hp = plus(1.0,(method(($self).danger,"get","danger_enemy_health",0) / 100.0));
var $danger_dmg = plus(1.0,(method(($self).danger,"get","danger_enemy_damage",0) / 100.0));
var $danger_spd = plus(1.0,(method(($self).danger,"get","danger_enemy_speed",0) / 100.0));
var $ehp = times(plus($hp0,times($hp_g,($w - 1))),$danger_hp);
var $ehp = times($ehp,plus(1.0,(($self.stat)("enemy_health") / 100.0)));
if(truth($boss)){
var $ehp = times($ehp,(truth((compare($w,12) <= 0))?0.75:1.0));
}
$e.max_hp = ($max)(1.0,($round)($ehp));
$e.hp = attr($e,"max_hp");
$e.dmg = ($max)(1.0,($round)(times(times(plus($dmg0,times($dmg_g,($w - 1))),$danger_dmg),plus(1.0,(($self.stat)("enemy_damage") / 100.0)))));
if(truth((function(v){return truth(v)?(compare($w,12) <= 0):v;})($boss))){
$e.dmg = ($max)(1.0,times(($e).dmg,0.75));
}
$e.speed = times(plus($spd,(($self).rng.uniform)((-$spdr),$spdr)),$danger_spd);
$e.speed = times(($e).speed,($max)(0,plus(1.0,(($self.stat)("enemy_speed") / 100.0))));
if(truth((equal(($e).eid,"looter")))){
$e.speed = times(($e).speed,plus(1,(($self.stat)("loot_alien_speed") / 100.0)));
if(truth(method(($self).taken_items,"get","item_whistle"))){
($self.say)("\u54e8\u58f0\uff01\u6218\u5229\u54c1\u751f\u7269\u51fa\u73b0\u4e86",1.5);
}
}
$e.value = $value;
$e.kb_res = $kbres;
$e.armor = plus($armor,times($armor_g,($w - 1)));
$e.loot_chance = $basedrop;
$e.item_chance = $itemdrop;
$e.ai = $ai;
$e.boss = ($bool)($boss);
$e.elite = ($bool)($elite);
$e.kind = ($self._enemy_kind)($e);
$e.neutral = (contains($NEUTRAL,$eid));
$e.radius = (truth($boss)?30.0:(truth($elite)?22.0:16.0));
$e.cd = (($self).rng.uniform)(0.2,0.8);
var $min_d = plus(300.0,$dist_extra);
for (var _v228=iter(($range)(24)), _v229=0; _v229<_v228.length; _v229++) {
var $_ = _v228[_v229];
if(truth($edge)){
var $side = (($self).rng.randint)(0,3);
if(truth((equal($side,0)))){
var _v224=[(($self).rng.uniform)(40,(($self).map_w - 40)),40.0]; var $x = _v224[0]; var $y = _v224[1];
} else {
if(truth((equal($side,1)))){
var _v225=[(($self).rng.uniform)(40,(($self).map_w - 40)),(($self).map_h - 40.0)]; var $x = _v225[0]; var $y = _v225[1];
} else {
if(truth((equal($side,2)))){
var _v226=[40.0,(($self).rng.uniform)(40,(($self).map_h - 40))]; var $x = _v226[0]; var $y = _v226[1];
} else {
var _v227=[(($self).map_w - 40.0),(($self).rng.uniform)(40,(($self).map_h - 40))]; var $x = _v227[0]; var $y = _v227[1];
}
}
}
} else {
var $ang = (($self).rng.uniform)(0,times(($math).pi,2));
var $r = (($self).rng.uniform)($min_d,plus($min_d,420));
var $x = plus(($self).px,times(($math.cos)($ang),$r));
var $y = plus(($self).py,times(($math.sin)($ang),$r));
var $x = ($min)((($self).map_w - 30),($max)(30,$x));
var $y = ($min)((($self).map_h - 30),($max)(30,$y));
}
if(truth((compare(plus(Math.pow(($x - ($self).px),2),Math.pow(($y - ($self).py),2)),times($min_d,$min_d)) >= 0))){
break;
}
var $min_d = ($max)(25.0,($min_d - 5.0));
}
var _v230=[$x,$y]; $e.x = _v230[0]; $e.y = _v230[1];
$e.spawn_t = 0.35;
method(($self).enemies,"append",$e);
return $e;
return null;
};})(false,0.0,true);
$Game.prototype.step=function($dt){
var $self=this;
if(truth((!equal(($self).state,"wave")))){
if(truth((compare(($self).notice_t,0) > 0))){
$self.notice_t = (($self).notice_t - $dt);
}
($self._update_texts)($dt);
return null;
}
var $dt = ($max)(0.001,($min)(0.1,$dt));
$self.run_time = plus(($self).run_time,$dt);
$self.elapsed = plus(($self).elapsed,$dt);
$self.time_left = (($self).time_left - $dt);
($self._move_player)($dt);
($self._update_weapons)($dt);
if(truth(($self).pets)){
method($pets,"update",$self,$dt);
}
if(truth((function(v){return truth(v)?v:($self).mines;})(($self).turrets))){
method($structures,"update",$self,$dt);
}
var $starts = mapping([]);
if(truth((function(){for (var _v231=iter(($self).bullets), _v232=0; _v232<_v231.length; _v232++) {
var $b = _v231[_v232];
if(truth((!truth(($b).enemy))))return true;
} return false;}()))){
var $starts = (function(){var out=mapping([]);for (var _v233=iter(($self).enemies), _v234=0; _v234<_v233.length; _v234++) {
var $e = _v233[_v234];
put(out,$e,[($e).x,($e).y]);
} return out;}());
}
var $enemy_dt = (truth((compare(($self).slow_until,($self).elapsed) > 0))?times($dt,0.25):$dt);
($self._update_enemies)($enemy_dt);
($self._update_bullets)($dt,$starts,$enemy_dt);
if(truth((compare(($self).hp,0) <= 0))){
($self.finish)(false);
return null;
}
($self._update_golds)($dt);
($self._update_texts)($dt);
($equipment.tick)($self,$dt);
($self._update_regen)($dt);
($self._update_spawner)($dt);
($self._update_camera)();
if(truth((compare(($self).iframe,0) > 0))){
$self.iframe = (($self).iframe - $dt);
}
if(truth((compare(($self).notice_t,0) > 0))){
$self.notice_t = (($self).notice_t - $dt);
}
if(truth((compare(($self).hp,0) <= 0))){
($self.finish)(false);
return null;
}
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?(function(v){return truth(v)?(!truth((function(){for (var _v237=iter(($self).spawn_queue), _v238=0; _v238<_v237.length; _v238++) {
var $req = _v237[_v238];
if(truth(method($req,"get","boss")))return true;
} return false;}()))):v;})((!truth((function(){for (var _v235=iter(($self).enemies), _v236=0; _v236<_v235.length; _v236++) {
var $e = _v235[_v236];
if(truth(($e).boss))return true;
} return false;}())))):v;})(($self).dead_boss);})((compare(($self).time_left,0) <= 0)))){
($self.end_wave)();
}
return null;
};
$Game.prototype._move_player=function($dt){
var $self=this;
var _v239=[($self).move_x,($self).move_y]; var $mx = _v239[0]; var $my = _v239[1];
var $ln = ($math.sqrt)(plus(times($mx,$mx),times($my,$my)));
if(truth((compare($ln,0.01) < 0))){
return null;
}
if(truth((compare($ln,1.0) > 0))){
var _v240=[($mx / $ln),($my / $ln)]; var $mx = _v240[0]; var $my = _v240[1];
}
var _v241=[($self).px,($self).py]; var $start_x = _v241[0]; var $start_y = _v241[1];
var $spd = attr($self,"move_speed");
$self.px = plus(($self).px,times(times($mx,$spd),$dt));
$self.py = plus(($self).py,times(times($my,$spd),$dt));
$self.px = ($max)(20.0,($min)((($self).map_w - 20.0),($self).px));
$self.py = ($max)(20.0,($min)((($self).map_h - 20.0),($self).py));
for (var _v245=iter(($self).weapons), _v246=0; _v246<_v245.length; _v246++) {
var $weapon = _v245[_v246];
for (var _v242=iter(method(method(($weapon.rec)(),"get","events",mapping([])),"get","gain_stat_for_every_step_after_equip",[])), _v243=0; _v243<_v242.length; _v243++) {
var _v244=_v242[_v243]; var $key = _v244[0]; var $value = _v244[1]; var $rule = _v244[2];
$weapon.distance_walked = plus(($weapon).distance_walked,($math.hypot)((($self).px - $start_x),(($self).py - $start_y)));
var $distance = times(at($rule,"value2"),100.0);
while(truth((compare(($weapon).distance_walked,$distance) >= 0))){
$weapon.distance_walked = (($weapon).distance_walked - $distance);
(($self).stats.bump)($key,$value);
}
}
}
return null;
};
$Game.prototype._update_regen=function($dt){
var $self=this;
var $reg = ($self.stat)("stat_hp_regeneration");
for (var _v247=iter(method(($self).equipment_events,"get","hp_regen_bonus",[])), _v248=0; _v248<_v247.length; _v248++) {
var _v249=_v247[_v248]; var $_ = _v249[0]; var $bonus = _v249[1]; var $rule = _v249[2];
if(truth((compare(times(($self).hp,100),times(attr($self,"max_hp"),at($rule,"value2"))) < 0))){
var $reg = times($reg,plus(1,$bonus));
}
}
var $torture = ($self.stat)("torture");
if(truth((function(v){return truth(v)?($equipment.periodic)($self,"torture",1.0,$dt):v;})($torture))){
var $old_hp = ($self).hp;
$self.hp = ($min)(attr($self,"max_hp"),plus(($self).hp,$torture));
($self).challenges.healed = plus((($self).challenges).healed,(($self).hp - $old_hp));
(($self).challenges.peak)("wave_heal",(($self).challenges).healed);
}
if(truth((compare($reg,0) > 0))){
$self.regen_progress = plus(($self).regen_progress,($dt / ($hp_regen_interval)($reg)));
while(truth((compare(($self).regen_progress,(1.0 - 1e-09)) >= 0))){
$self.regen_progress = ($max)(0.0,(($self).regen_progress - 1.0));
($self._heal)(1);
}
} else {
$self.regen_progress = 0.0;
}
if(truth(($self.stat)("lose_hp_per_second"))){
$self.pain_timer = plus(($self).pain_timer,$dt);
if(truth((compare(($self).pain_timer,1) >= 0))){
$self.pain_timer = (($self).pain_timer - 1);
$self.hp = (($self).hp - ($self.stat)("lose_hp_per_second"));
}
}
var $streamers = method(($self).character_ids,"count","character_streamer");
if(truth($streamers)){
$self.stand_timer = (truth((function(v){return truth(v)?v:($self).move_y;})(($self).move_x))?0:plus(($self).stand_timer,$dt));
if(truth((compare(($self).stand_timer,1.0) >= 0))){
$self.stand_timer = (($self).stand_timer - 1.0);
$self.gold = plus(($self).gold,times($streamers,($min)(25,($max)(1,($int)(times(($self).gold,0.03))))));
}
}
return null;
};
$Game.prototype._heal=function($amount){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:($self.stat)("torture");})(($self.stat)("no_heal"));})((compare(($self).hp,attr($self,"max_hp")) >= 0));})((compare(($self).hp,0) <= 0));})((compare($amount,0) <= 0)))){
return 0;
}
var $healed = ($min)((attr($self,"max_hp") - ($self).hp),$amount);
$self.hp = plus(($self).hp,$healed);
if(truth((equal(($self).state,"wave")))){
($self).challenges.healed = plus((($self).challenges).healed,$healed);
(($self).challenges.peak)("wave_heal",(($self).challenges).healed);
}
for (var _v250=iter(method(($self).role,"get","dmg_when_heal",[])), _v251=0; _v251<_v250.length; _v251++) {
var _v252=_v250[_v251]; var $_ = _v252[0]; var $percent = _v252[1];
($self._random_stat_hit)(plus(10,(times(attr($self,"max_hp"),$percent) / 100.0)));
}
return $healed;
return null;
};
$Game.prototype._random_stat_hit=function($damage){
var $self=this;
var $targets = (function(){var out=[];for (var _v253=iter(($self).enemies), _v254=0; _v254<_v253.length; _v254++) {
var $e = _v253[_v254];
if(truth((function(v){return truth(v)?(compare(($e).hp,0) > 0):v;})((!truth(($e).neutral))))){out.push($e);}
} return out;}());
if(truth($targets)){
($self.hit_enemy)((($self).rng.choice)($targets),times($damage,plus(1,(($self.stat)("stat_percent_damage") / 100.0))),0,1,0,0,undefined,true);
}
return null;
};
$Game.prototype._role_explosion=function($on_hit){
var $self=this;
method(($self).sound_events,"add","blast");
var $damage = (truth($on_hit)?plus(30,times(3,($sum)((function(){var out=[];for (var _v255=iter(["stat_melee_damage","stat_ranged_damage","stat_elemental_damage"]), _v256=0; _v256<_v255.length; _v256++) {
var $k = _v255[_v256];
out.push(($self.stat)($k));
} return out;}())))):plus(10,times(5,($self.stat)("stat_melee_damage"))));
var $damage = times($damage,($max)(0,plus(1,(plus(($self.stat)("explosion_damage"),($self.stat)("stat_percent_damage")) / 100.0))));
var $radius = times(100,($max)(0,plus(1,(($self.stat)("explosion_size") / 100.0))));
method(($self).impacts,"append",[($self).px,($self).py,($self).elapsed,false,"rocket",$radius]);
($self.blast_hits)(($self).px,($self).py,$damage,$radius);
return null;
};
$Game.prototype.blast_hits=(function(_d0,_d1,_d2,_d3,_d4){return function($x,$y,$damage,$radius,$skip,$wid,$hit_trees,$silent,$direct_kills){
var $self=this;
if ($skip === undefined) $skip = _d0;
if ($wid === undefined) $wid = _d1;
if ($hit_trees === undefined) $hit_trees = _d2;
if ($silent === undefined) $silent = _d3;
if ($direct_kills === undefined) $direct_kills = _d4;
var $kills = $direct_kills;
for (var _v257=iter(($list)(($self).enemies)), _v258=0; _v258<_v257.length; _v258++) {
var $enemy = _v257[_v258];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare(($enemy).hp,0) <= 0);})((function(v){return truth(v)?(!truth($hit_trees)):v;})(($enemy).neutral));})(($enemy === $skip)))){
continue;
}
if(truth((compare(($math.hypot)((($enemy).x - $x),(($enemy).y - $y)),plus($radius,($enemy).radius)) <= 0))){
($self.hit_enemy)($enemy,$damage,0,1,0,0,$wid,$silent);
if(truth((function(v){return truth(v)?(compare(($enemy).hp,0) <= 0):v;})((!truth(($enemy).neutral))))){
var $kills = plus($kills,1);
}
}
}
(($self).challenges.peak)("blast",$kills);
return null;
};})(null,"",true,true,0);
$Game.prototype._update_camera=function(){
var $self=this;
var _v259=[$VIEW_W,$VIEW_H]; var $vw = _v259[0]; var $vh = _v259[1];
$self.cam_x = ($_follow_axis)(($self).cam_x,($self).px,$vw,($self).map_w);
$self.cam_y = ($_follow_axis)(($self).cam_y,($self).py,$vh,($self).map_h);
return null;
};
$Game.prototype._weapon_params=function($w){
var $self=this;
var $rec = ($w.rec)();
var $specialties = mapping([]);
for (var _v260=iter(method(($self).role,"get","specialties",[])), _v261=0; _v261<_v260.length; _v261++) {
var _v262=_v260[_v261]; var $group = _v262[0]; var $field = _v262[1]; var $amount = _v262[2];
if(truth((contains(method(($roles).WEAPON_CLASSES,"get",($w).wid,[]),$group)))){
put($specialties,$field,plus(method($specialties,"get",$field,0),$amount));
}
}
var $sc = (function(v){return truth(v)?v:[];})(method($rec,"get","sc"));
var $arrow_stat = null;
var $dmg = ($float)(method($rec,"get","dmg",1));
var $bonus = ($sum)((function(){var out=[];for (var _v263=iter(method(($self).equipment_events,"get","weapon_scaling_stats",[])), _v264=0; _v264<_v263.length; _v264++) {
var _v265=_v263[_v264]; var $key = _v265[0]; var $value = _v265[1]; var $_ = _v265[2];
out.push((times(($self.stat)($key),$value) / 100.0));
} return out;}()));
for (var _v266=iter($sc), _v267=0; _v267<_v266.length; _v267++) {
var _v268=_v266[_v267]; var $stat = _v268[0]; var $ratio = _v268[1];
if(truth((equal($stat,"stat_levels")))){
var $bonus = plus($bonus,times(($self).level,$ratio));
} else {
if(truth((equal($stat,"arrow_scaling")))){
var $arrow_stat = ($equipment.choose_arrow)($self);
var $bonus = plus($bonus,times(($self.stat)($arrow_stat),$ratio));
} else {
if(truth((equal($stat,"stat_evolution")))){
var $bonus = plus($bonus,times(($abs)(($self.stat)("stat_evolution")),$ratio));
} else {
var $bonus = plus($bonus,times(($self.stat)($stat),$ratio));
}
}
}
}
var $events = method($rec,"get","events",mapping([]));
for (var _v269=iter(method($events,"get","EFFECT_WEAPON_DOUBLE_DAMAGE_IF_STAT",[])), _v270=0; _v270<_v269.length; _v270++) {
var _v271=_v269[_v270]; var $_ = _v271[0]; var $threshold = _v271[1]; var $rule = _v271[2];
if(truth((compare(($self.stat)(at($rule,"stat_name")),$threshold) >= 0))){
var $dmg = times($dmg,2);
}
}
for (var _v272=iter(method($events,"get","effect_no_hit_boost",[])), _v273=0; _v273<_v272.length; _v273++) {
var _v274=_v272[_v273]; var $_ = _v274[0]; var $value = _v274[1]; var $rule = _v274[2];
var $bonus = plus($bonus,times(($int)(((($self).elapsed - ($w).hitless_since) / at($rule,"interval"))),$value));
}
var $local_ls = 0;
for (var _v275=iter(method($events,"get","linked",[])), _v276=0; _v276<_v275.length; _v276++) {
var _v277=_v275[_v276]; var $dest = _v277[0]; var $value = _v277[1]; var $source = _v277[2]; var $unit = _v277[3]; var $_ = _v277[4];
if(truth((equal($source,"free_weapon_slots")))){
var $bonus = plus($bonus,(times($value,($self.weapon_slots_free)()) / ($float)($unit)));
} else {
if(truth((function(v){return truth(v)?(equal($source,"percent_player_missing_health")):v;})((equal($dest,"stat_lifesteal"))))){
var $local_ls = plus($local_ls,times($value,($int)((times(100,($max)(0,(1.0 - (($self).hp / attr($self,"max_hp"))))) / $unit))));
}
}
}
for (var _v280=iter(method($events,"get","EFFECT_WEAPON_STACK",[])), _v281=0; _v281<_v280.length; _v281++) {
var _v282=_v280[_v281]; var $_ = _v282[0]; var $value = _v282[1]; var $_ = _v282[2];
var $bonus = plus($bonus,times($value,(($sum)((function(){var out=[];for (var _v278=iter(($self).weapons), _v279=0; _v279<_v278.length; _v279++) {
var $slot = _v278[_v279];
out.push((equal(($slot).wid,($w).wid)));
} return out;}())) - 1)));
}
var $dmg = ($max)(1.0,plus(plus($dmg,$bonus),method($specialties,"get","damage",0)));
var $percent = plus(($self.stat)("stat_percent_damage"),method($specialties,"get","stat_percent_damage",0));
if(truth((contains(($strikes).BLAST_RADIUS,($w).wid)))){
var $percent = plus($percent,($self.stat)("explosion_damage"));
}
var $pct = plus(1.0,($percent / 100.0));
var $dmg = ($max)(1.0,($round)(times($dmg,$pct)));
var $crit = plus(($float)(method($rec,"get","cc",0.0)),(($min)(($self.stat)("stat_crit_chance"),(function(v){return truth(v)?v:9999.0;})(($self.stat)("crit_chance_cap"))) / 100.0));
var $critd = plus(($float)(method($rec,"get","cdm",2.0)),(plus(($self.stat)("stat_crit_damage"),($self.stat)("bonus_crit_damage")) / 100.0));
var $rmin = ($float)(method($rec,"get","rmin",0.0));
var $rmin = ($max)($MIN_RANGE,$rmin);
var $rmax = ($float)(method($rec,"get","rmax",100.0));
if(truth((equal(at(at(($T).WEAPONS,($w).wid),1),0)))){
var $rmax = plus($rmax,(($self.stat)("stat_range") / 2.0));
} else {
var $rmax = plus($rmax,($self.stat)("stat_range"));
}
var $rmax = ($max)($rmin,plus($rmax,method($specialties,"get","max_range",0)));
var $atk = (plus(($self.stat)("stat_attack_speed"),method($specialties,"get","attack_speed_mod",0)) / 100.0);
var $cd = ($max)($MIN_COOLDOWN,($float)(method($rec,"get","cd",30)));
if(truth((compare($atk,0) < 0))){
var $cd = ($max)($MIN_COOLDOWN,times($cd,plus(1.0,($abs)($atk))));
} else {
var $cd = ($max)($MIN_COOLDOWN,($cd / plus(1.0,$atk)));
}
for (var _v283=iter(method(($self).equipment_events,"get","minimum_weapon_cooldowns",[])), _v284=0; _v284<_v283.length; _v284++) {
var _v285=_v283[_v284]; var $_ = _v285[0]; var $minimum = _v285[1]; var $_ = _v285[2];
var $cd = ($max)($cd,$minimum);
}
return mapping([["arrow_stat",$arrow_stat],["dmg",$dmg],["crit",$crit],["critd",$critd],["rmin",$rmin],["rmax",$rmax],["cd",$cd],["acc",($max)(0,plus(($float)(method($rec,"get","acc",1.0)),(($self.stat)("accuracy") / 100.0)))],["kb",plus(($float)(method($rec,"get","kb",0)),($self.stat)("knockback"))],["npj",plus(($int)(method($rec,"get","npj",1)),($int)(($self.stat)("projectiles")))],["pspr",($float)(method($rec,"get","pspr",0.0))],["prc",plus(($int)(method($rec,"get","prc",0)),($int)(($self.stat)("piercing")))],["prd",($max)(0.0,(($float)(method($rec,"get","prd",0.0)) - (($self.stat)("piercing_damage") / 100.0)))],["bnc",plus(($int)(method($rec,"get","bnc",0)),($int)(($self.stat)("bounce")))],["bnd",($float)(method($rec,"get","bnd",0.0))],["psp",($float)(method($rec,"get","psp",3000.0))],["melee",(equal(at(at(($T).WEAPONS,($w).wid),1),0))],["atktype",($int)(method($rec,"get","atk",0))],["ls",plus(($float)(method($rec,"get","ls",0.0)),(plus(plus($local_ls,($self.stat)("stat_lifesteal")),method($specialties,"get","lifesteal",0)) / 100.0))],["heal",($bool)(method($rec,"get","heal",false))]]);
return null;
};
$Game.prototype._weapon_origin=function($w){
var $self=this;
var _v286=($strikes.weapon_mount)(method(($self).weapons,"index",$w),($len)(($self).weapons)); var $dx = _v286[0]; var $dy = _v286[1]; var $_ = _v286[2];
return [plus(($self).px,$dx),plus(($self).py,$dy)];
return null;
};
$Game.prototype._find_target=function($p,$origin){
var $self=this;
var $best = null;
var $best_rank = null;
var $limit = (truth(at($p,"melee"))?at($p,"rmax"):plus(at($p,"rmax"),50.0));
var _v287=$origin; var $ox = _v287[0]; var $oy = _v287[1];
for (var _v289=iter(($self).enemies), _v290=0; _v290<_v289.length; _v290++) {
var $e = _v289[_v290];
if(truth((function(v){return truth(v)?v:(compare(($e).charm_until,($self).elapsed) > 0);})((compare(($e).hp,0) <= 0)))){
continue;
}
var $d = (($math.hypot)((($e).x - $ox),(($e).y - $oy)) - ($e).radius);
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?(compare(at($p,"rmin"),$MIN_RANGE) > 0):v;})((compare($d,at($p,"rmin")) < 0));})((compare($d,$limit) > 0)))){
continue;
}
var $rank = [($e).neutral,$d];
if(truth((function(v){return truth(v)?(compare($rank,$best_rank) >= 0):v;})(($best_rank !== null)))){
continue;
}
var _v288=[$rank,$e]; var $best_rank = _v288[0]; var $best = _v288[1];
}
return $best;
return null;
};
$Game.prototype._update_weapons=function($dt){
var $self=this;
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:($self).move_y;})(($self).move_x):v;})((equal(method((($self).stats).rules,"get","can_attack_while_moving",1),0))))){
for (var _v291=iter(($self).weapons), _v292=0; _v292<_v291.length; _v292++) {
var $w = _v291[_v292];
$w.cd = ($max)(0,(($w).cd - $dt));
$w.pending = null;
$w.jab_target = null;
}
return null;
}
for (var _v293=iter(($tuple)(($self).weapons)), _v294=0; _v294<_v293.length; _v294++) {
var $w = _v293[_v294];
if(truth((!contains(($self).weapons,$w)))){
continue;
}
$w.cd = (($w).cd - $dt);
if(truth((($w).pending !== null))){
if(truth((compare(($self).elapsed,plus(($w).attack_at,($w).windup)) < 0))){
continue;
}
($self._melee_hit)($w,($w).pending,($w).attack_angle);
$w.pending = null;
$w.jab_target = null;
if(truth((!contains(($self).weapons,$w)))){
continue;
}
}
if(truth((compare(($w).cd,0) > 0))){
continue;
}
var $p = ($self._weapon_params)($w);
var $target = ($self._find_target)($p,($self._weapon_origin)($w));
if(truth(($target === null))){
$w.cd = 0.05;
continue;
}
($self._fire)($w,$p,$target);
var $cd = at($p,"cd");
var $reload = method(($w.rec)(),"get","reload");
if(truth((function(v){return truth(v)?(equal(modulo(($w).shots,at($reload,0)),0)):v;})($reload))){
var $cd = times($cd,(at($reload,1) / at(($w.rec)(),"cd")));
}
$w.cd = ($cd / $TICKS);
}
return null;
};
$Game.prototype._fire=(function(_d0){return function($w,$p,$target,$origin){
var $self=this;
if ($origin === undefined) $origin = _d0;
var _v295=(truth(($origin !== null))?$origin:($self._weapon_origin)($w)); var $ox = _v295[0]; var $oy = _v295[1];
var _v296=[(($target).x - $ox),(($target).y - $oy)]; var $dx = _v296[0]; var $dy = _v296[1];
var $ang = ($math.atan2)($dy,$dx);
$w.attack_at = ($self).elapsed;
$w.attack_angle = $ang;
$w.attack_distance = ($math.hypot)($dx,$dy);
$w.shots = plus(($w).shots,1);
if(truth(method(($w.rec)(),"get","alternate"))){
$w.family = (truth(modulo(($w).shots,2))?"thrust":"sweep");
}
var $local = method(($w.rec)(),"get","events",mapping([]));
if(truth((contains($local,"reload_turrets_on_shoot")))){
for (var _v297=iter(($self).turrets), _v298=0; _v298<_v297.length; _v298++) {
var $turret = _v297[_v298];
var $kind = at(($turret).spec,"type");
if(truth((function(v){return truth(v)?(!equal($kind,"turret_healing")):v;})(method($kind,"startswith","turret")))){
$turret.cooldown = 0;
}
}
}
for (var _v299=iter(method($local,"get","modify_every_x_projectile",[])), _v300=0; _v300<_v299.length; _v300++) {
var _v301=_v299[_v300]; var $_ = _v301[0]; var $interval = _v301[1]; var $_ = _v301[2];
if(truth((function(v){return truth(v)?(equal(modulo(($w).shots,$interval),0)):v;})((equal(($w).wid,"weapon_javelin"))))){
put($p,"crit",plus(at($p,"crit"),1));
}
}
if(truth((function(v){return truth(v)?(equal(modulo(($w).shots,5),0)):v;})(method(($self).taken_items,"get","item_seashell")))){
put($p,"npj",plus(at($p,"npj"),times(3,at(($self).taken_items,"item_seashell"))));
}
if(truth(at($p,"melee"))){
if(truth((equal(attr($w,"family"),"jab")))){
$w.jab_target = $target;
}
$w.windup = ($min)(at(at(($strikes).MELEE_TIMING,attr($w,"family")),0),(times(0.36,at($p,"cd")) / $TICKS));
$w.attack_distance = ($min)(($w).attack_distance,at($p,"rmax"));
$w.pending = $p;
return null;
}
method(($self).sound_events,"add",attr($w,"family"));
var $n = ($max)(1,at($p,"npj"));
var $reach = plus(at($p,"rmax"),60.0);
var $barrel = (truth(($origin === null))?16.0:48.0);
$w.muzzle = ($min)($barrel,($max)(0.0,((($w).attack_distance - ($target).radius) - 10.0)));
var $muzzle_x = plus($ox,times(($math.cos)($ang),($w).muzzle));
var $muzzle_y = plus($oy,times(($math.sin)($ang),($w).muzzle));
var $spread = ($max)(0.0,at($p,"pspr"));
for (var _v311=iter(($range)($n)), _v312=0; _v312<_v311.length; _v312++) {
var $i = _v311[_v312];
if(truth((function(v){return truth(v)?(compare($n,1) > 0):v;})((equal(attr($w,"family"),"scatter"))))){
var $a = plus($ang,times($spread,((plus(plus(times(2.0,$i),1),(($self).rng.uniform)(-0.35,0.35)) / $n) - 1)));
} else {
var $a = plus($ang,(($self).rng.uniform)((-$spread),$spread));
}
var $a = plus($a,(truth((compare(at($p,"acc"),1.0) < 0))?(($self).rng.uniform)(plus(-1.0,at($p,"acc")),(1.0 - at($p,"acc"))):0.0));
var $crit = (function(v){return truth(v)?(compare((($self).rng.random)(),at($p,"crit")) <= 0):v;})((compare(at($p,"crit"),0) > 0));
var $dmg = times(at($p,"dmg"),(truth($crit)?at($p,"critd"):1.0));
var $b = ($Bullet)();
var _v302=[$muzzle_x,$muzzle_y]; $b.x = _v302[0]; $b.y = _v302[1];
$b.vx = times(($math.cos)($a),at($p,"psp"));
$b.vy = times(($math.sin)($a),at($p,"psp"));
$b.dmg = ($max)(1.0,($round)($dmg));
$b.life = (($reach - ($w).muzzle) / ($max)(1.0,at($p,"psp")));
var _v303=[at($p,"ls"),at($p,"kb")]; $b.lifesteal = _v303[0]; $b.knockback = _v303[1];
var _v304=[$w,method($p,"get","arrow_stat")]; $b.source_weapon = _v304[0]; $b.arrow_stat = _v304[1];
$b.slow_area = (contains($local,"effect_slow_in_zone"));
$b.pierce = plus(at($p,"prc"),(truth($crit)?($int)(($self.stat)("pierce_on_crit")):0));
if(truth((equal(($b).arrow_stat,"stat_ranged_damage")))){
$b.pierce = plus(($b).pierce,at(at(at($local,"EFFECT_CARBON_BOW_RANGED"),0),1));
}
$b.bounce = at($p,"bnc");
if(truth($crit)){
$b.pierce = plus(($b).pierce,($sum)((function(){var out=[];for (var _v305=iter(method($local,"get","pierce_on_crit",[])), _v306=0; _v306<_v305.length; _v306++) {
var _v307=_v305[_v306]; var $_ = _v307[0]; var $value = _v307[1]; var $_ = _v307[2];
out.push($value);
} return out;}())));
$b.bounce = plus(($b).bounce,($sum)((function(){var out=[];for (var _v308=iter(method($local,"get","bounce_on_crit",[])), _v309=0; _v309<_v308.length; _v309++) {
var _v310=_v308[_v309]; var $_ = _v310[0]; var $value = _v310[1]; var $_ = _v310[2];
out.push($value);
} return out;}())));
}
$b.prd = at($p,"prd");
$b.bnd = at($p,"bnd");
$b.crit = $crit;
$b.radius = 9.0;
$b.ico = (truth($crit)?"spectral_arrow":"arrow");
$b.weapon_id = ($w).wid;
$b.enemy = false;
method(($self).bullets,"append",$b);
}
if(truth(at($p,"heal"))){
($self._heal)(times(at($p,"dmg"),0.5));
}
return null;
};})(null);
$Game.prototype._melee_hit=(function(_d0){return function($w,$p,$ang,$origin){
var $self=this;
if ($origin === undefined) $origin = _d0;
method(($self).sound_events,"add",attr($w,"family"));
var _v313=(truth(($origin !== null))?$origin:($self._weapon_origin)($w)); var $ox = _v313[0]; var $oy = _v313[1];
var _v314=[($math.cos)($ang),($math.sin)($ang)]; var $ux = _v314[0]; var $uy = _v314[1];
var $reach = at($p,"rmax");
var $candidates = [];
for (var _v317=iter(($self).enemies), _v318=0; _v318<_v317.length; _v318++) {
var $e = _v317[_v318];
if(truth((function(v){return truth(v)?v:(compare(($e).charm_until,($self).elapsed) > 0);})((compare(($e).hp,0) <= 0)))){
continue;
}
var _v315=[(($e).x - $ox),(($e).y - $oy)]; var $dx = _v315[0]; var $dy = _v315[1];
var $distance = ($math.hypot)($dx,$dy);
if(truth((function(v){return truth(v)?(compare($distance,plus($reach,($e).radius)) > 0):v;})((!equal(attr($w,"family"),"slam"))))){
continue;
}
var _v316=[plus(times($dx,$ux),times($dy,$uy)),plus(times($dx,(-$uy)),times($dy,$ux))]; var $along = _v316[0]; var $side = _v316[1];
if(truth((equal(attr($w,"family"),"slam")))){
if(truth((compare(($math.hypot)(($along - ($w).attack_distance),$side),plus(($strikes).SLAM_RADIUS,($e).radius)) > 0))){
continue;
}
} else {
if(truth((equal(attr($w,"family"),"sweep")))){
if(truth((compare($along,(times(-0.12,$distance) - ($e).radius)) < 0))){
continue;
}
} else {
var $width = (truth((equal(attr($w,"family"),"jab")))?22.0:12.0);
if(truth((function(v){return truth(v)?v:(compare(($abs)($side),plus($width,($e).radius)) > 0);})((compare($along,(-($e).radius)) < 0)))){
continue;
}
}
}
if(truth((function(v){return truth(v)?($e === ($w).jab_target):v;})((equal(attr($w,"family"),"jab"))))){
var $candidates = [[$distance,$e]];
break;
}
method($candidates,"append",[$distance,$e]);
}
if(truth((contains(["jab","thrust"],attr($w,"family"))))){
method($candidates,"sort",{"key":function($pair){

return at($pair,0);
return null;
}});
var $candidates = slicePy($candidates,null,(truth((equal(attr($w,"family"),"jab")))?1:2),null);
}
for (var _v319=iter($candidates), _v320=0; _v320<_v319.length; _v320++) {
var _v321=_v319[_v320]; var $_ = _v321[0]; var $e = _v321[1];
($self.hit_enemy)($e,at($p,"dmg"),at($p,"crit"),at($p,"critd"),at($p,"ls"),at($p,"kb"),($w).wid,undefined,$w);
if(truth((function(v){return truth(v)?(!contains(($self).weapons,$w)):v;})(($origin === null)))){
break;
}
}
return null;
};})(null);
$Game.prototype.hit_enemy=(function(_d0,_d1,_d2,_d3){return function($e,$dmg,$crit_chance,$critd,$ls,$kb,$wid,$silent,$weapon,$arrow_stat){
var $self=this;
if ($wid === undefined) $wid = _d0;
if ($silent === undefined) $silent = _d1;
if ($weapon === undefined) $weapon = _d2;
if ($arrow_stat === undefined) $arrow_stat = _d3;
var $local = (truth($weapon)?method(($weapon.rec)(),"get","events",mapping([])):mapping([]));
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(contains($local,"crit_on_whip_tip")):v;})((equal(attr($weapon,"family"),"sweep"))):v;})($weapon))){
if(truth((compare(($math.hypot)((($e).x - ($self).px),(($e).y - ($self).py)),(at(($self._weapon_params)($weapon),"rmax") - at(at(at($local,"crit_on_whip_tip"),0),1))) >= 0))){
var $crit_chance = 1;
}
}
if(truth((function(v){return truth(v)?(contains($local,"crit_on_hitting_burning_target")):v;})(($e).burn_left))){
var $crit_chance = 1;
}
if(truth((!contains(($self).enemies,$e)))){
return null;
}
var $crit = (function(v){return truth(v)?(compare((($self).rng.random)(),$crit_chance) <= 0):v;})((compare($crit_chance,0) > 0));
var $val = ($equipment.damage_bonus)($self,$e,$weapon,$crit,times($dmg,(truth($crit)?$critd:1.0)));
if(truth((compare(($e).vulnerable_until,($self).elapsed) > 0))){
var $val = times($val,plus(1,(($e).vulnerability / 100.0)));
}
if(truth((function(v){return truth(v)?v:($e).elite;})(($e).boss))){
var $val = times($val,($max)(0,plus(1.0,(($self.stat)("damage_against_bosses") / 100.0))));
}
var $val = ($max)(1.0,($round)($val));
if(truth(attr($e,"armor"))){
var $val = ($max)(1.0,($val - attr($e,"armor")));
}
if(truth((function(){for (var _v322=iter(method($local,"get","EFFECT_ONE_SHOT_ON_HIT_EFFECT",[])), _v323=0; _v323<_v322.length; _v323++) {
var _v324=_v322[_v323]; var $_ = _v324[0]; var $chance = _v324[1]; var $_ = _v324[2];
if(truth((compare(times((($self).rng.random)(),100),$chance) < 0)))return true;
} return false;}()))){
var $val = ($max)(($e).hp,$val);
}
if(truth((function(v){return truth(v)?($self.stat)("one_shot_trees"):v;})(($e).neutral))){
var $val = ($e).hp;
}
$e.hp = (($e).hp - $val);
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?v:(function(v){return truth(v)?(compare((($self).rng.random)(),times(0.25,at(($self).taken_items,"item_scared_sausage"))) < 0):v;})(method(($self).taken_items,"get","item_scared_sausage",0));})((contains(["weapon_torch","weapon_flamethrower","weapon_wand"],$wid))):v;})((!truth($silent))):v;})($wid))){
($equipment.ignite)($self,$e,(function(v){return truth(v)?v:$wid;})($weapon),3,plus(1,($self.stat)("stat_elemental_damage")));
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?v:(equal($arrow_stat,"stat_elemental_damage"));})((!equal($wid,"weapon_carbon_bow"))):v;})((contains(($weapon.rec)(),"burn"))):v;})($weapon))){
var _v325=at(($weapon.rec)(),"burn"); var $ticks = _v325[0]; var $base = _v325[1]; var $ratio = _v325[2];
($equipment.ignite)($self,$e,$weapon,$ticks,plus($base,times($ratio,($self.stat)("stat_elemental_damage"))));
}
if(truth($weapon)){
($equipment.hit_effects)($self,$e,$weapon,$val,$arrow_stat);
}
for (var _v326=iter(plus(($tuple)(method($local,"get","enemy_percent_damage_taken",[])),method(($self).item_hit_rules,"get","enemy_percent_damage_taken",[]))), _v327=0; _v327<_v326.length; _v327++) {
var _v328=_v326[_v327]; var $_ = _v328[0]; var $value = _v328[1]; var $rule = _v328[2];
if(truth((compare(times((($self).rng.random)(),100),method($rule,"get","chance",100)) < 0))){
var $old = (truth((compare(($e).vulnerable_until,($self).elapsed) > 0))?($e).vulnerability:0);
$e.vulnerability = ($min)(times($value,method($rule,"get","max_stacks",1)),plus($old,$value));
$e.vulnerable_until = plus(($self).elapsed,method($rule,"get","duration_secs",1));
}
}
for (var _v329=iter(method(($self).equipment_events,"get","remove_speed",[])), _v330=0; _v330<_v329.length; _v330++) {
var _v331=_v329[_v330]; var $_ = _v331[0]; var $value = _v331[1]; var $rule = _v331[2];
if(truth((!truth($silent)))){
$e.tooth_slow = ($min)(at($rule,"value2"),plus(($e).tooth_slow,$value));
}
}
for (var _v333=iter(method($local,"get","timed_slow_on_hit",[])), _v334=0; _v334<_v333.length; _v334++) {
var _v335=_v333[_v334]; var $_ = _v335[0]; var $value = _v335[1]; var $rule = _v335[2];
var _v332=[plus(($self).elapsed,at($rule,"duration")),$value]; $e.slow_until = _v332[0]; $e.slow_percent = _v332[1];
}
for (var _v339=iter(method($local,"get","slow_area_on_hit",[])), _v340=0; _v340<_v339.length; _v340++) {
var _v341=_v339[_v340]; var $_ = _v341[0]; var $value = _v341[1]; var $rule = _v341[2];
for (var _v337=iter(($self).enemies), _v338=0; _v338<_v337.length; _v338++) {
var $nearby = _v337[_v338];
if(truth((compare(($math.hypot)((($nearby).x - ($e).x),(($nearby).y - ($e).y)),150) <= 0))){
var _v336=[plus(($self).elapsed,at($rule,"duration")),$value]; $nearby.slow_until = _v336[0]; $nearby.slow_percent = _v336[1];
}
}
}
for (var _v342=iter(method($local,"get","charm_on_hit",[])), _v343=0; _v343<_v342.length; _v343++) {
var _v344=_v342[_v343]; var $_ = _v344[0]; var $chance = _v344[1]; var $rule = _v344[2];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare(times((($self).rng.random)(),100),$chance) < 0):v;})((compare(0,($e).hp) < 0 && compare(($e).hp,(times(attr($e,"max_hp"),at($rule,"value2")) / 100.0)) < 0)):v;})((!truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:($e).neutral;})(($e).elite);})(($e).boss)))))){
$e.charm_until = plus(($self).elapsed,8);
}
}
for (var _v345=iter(method($local,"get","break_on_hit",[])), _v346=0; _v346<_v345.length; _v346++) {
var _v347=_v345[_v346]; var $_ = _v347[0]; var $value = _v347[1]; var $rule = _v347[2];
if(truth((function(v){return truth(v)?(contains(($self).weapons,$weapon)):v;})((compare(times((($self).rng.random)(),100),$value) < 0)))){
($self._weapon_bonuses)($weapon,-1);
method(($self).weapons,"remove",$weapon);
($self._update_loadout)();
($self.spawn_gold)(($int)(at($rule,"value2")),($e).x,($e).y);
}
}
$e.flash = 0.12;
if(truth((!truth($silent)))){
method(($self).sound_events,"add",(truth(($e).neutral)?"tree":(truth($crit)?"critical":"hit")));
method(($self).impacts,"append",[($e).x,($e).y,($self).elapsed,$crit,($strikes.family)($wid),times(method(($strikes).BLAST_RADIUS,"get",$wid,0.0),($max)(0,plus(1,(($self.stat)("explosion_size") / 100.0))))]);
}
if(truth((function(v){return truth(v)?(compare((($self).rng.random)(),$ls) <= 0):v;})((compare($ls,0) > 0)))){
($self._heal)(1.0);
}
if(truth((function(v){return truth(v)?(!truth(($e).neutral)):v;})($kb))){
var $d = (function(v){return truth(v)?v:1.0;})(($math.hypot)((($e).x - ($self).px),(($e).y - ($self).py)));
var $push = times(times($kb,6.0),(1.0 - ($min)(1.0,($e).kb_res)));
$e.x = plus(($e).x,times(((($e).x - ($self).px) / $d),$push));
$e.y = plus(($e).y,times(((($e).y - ($self).py) / $d),$push));
$e.x = ($min)((($self).map_w - 20),($max)(20,($e).x));
$e.y = ($min)((($self).map_h - 20),($max)(20,($e).y));
}
if(truth((!truth($silent)))){
var $col = (truth($crit)?"\u00a7c":"\u00a7f");
method(($self).texts,"append",($FloatText)(($e).x,((($e).y - ($e).radius) - 6),(truth($crit)?modulo("%d!",($int)($val)):modulo("%d",($int)($val))),$col));
}
if(truth((compare(($e).hp,0) <= 0))){
for (var _v348=iter(method($local,"get","EFFECT_CRATE_DIG_CHANCE",[])), _v349=0; _v349<_v348.length; _v349++) {
var _v350=_v348[_v349]; var $_ = _v350[0]; var $chance = _v350[1]; var $_ = _v350[2];
if(truth((compare(times((($self).rng.random)(),10000),$chance) < 0))){
($self.spawn_consumable)(($e).x,($e).y,2);
}
}
var $spreads = (truth(($e).burn_damage)?($int)(($self.stat)("burning_spread")):0);
if(truth($spreads)){
var $neighbors = (function(){var out=[];for (var _v351=iter(($self).enemies), _v352=0; _v352<_v351.length; _v352++) {
var $other = _v351[_v352];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare(($math.hypot)((($e).x - ($other).x),(($e).y - ($other).y)),200) <= 0):v;})((!truth(($other).neutral))):v;})(($other !== $e)))){out.push($other);}
} return out;}());
method($neighbors,"sort",{"key":function($other){

return plus(Math.pow((($e).x - ($other).x),2),Math.pow((($e).y - ($other).y),2));
return null;
}});
for (var _v353=iter(slicePy($neighbors,null,($max)(0,$spreads),null)), _v354=0; _v354<_v353.length; _v354++) {
var $other = _v353[_v354];
($equipment.ignite)($self,$other,(function(v){return truth(v)?v:$wid;})($weapon),3,($e).burn_damage);
}
}
if(truth((function(v){return truth(v)?$crit:v;})((!truth(($e).neutral))))){
if(truth((compare(times((($self).rng.random)(),100),($self.stat)("heal_on_crit_kill")) < 0))){
($self._heal)(1);
}
var $gold_chance = ($sum)((function(){var out=[];for (var _v355=iter(method(($self).item_hit_rules,"get","gold_on_crit_kill",[])), _v356=0; _v356<_v355.length; _v356++) {
var _v357=_v355[_v356]; var $_ = _v357[0]; var $v = _v357[1]; var $_ = _v357[2];
out.push($v);
} return out;}()));
var $gold_chance = plus($gold_chance,($sum)((function(){var out=[];for (var _v358=iter(method($local,"get","gold_on_crit_kill",[])), _v359=0; _v359<_v358.length; _v359++) {
var _v360=_v358[_v359]; var $_ = _v360[0]; var $v = _v360[1]; var $_ = _v360[2];
out.push($v);
} return out;}())));
if(truth((function(v){return truth(v)?(compare(times((($self).rng.random)(),100),$gold_chance) < 0):v;})($gold_chance))){
$self.gold = plus(($self).gold,1);
}
}
if(truth((function(v){return truth(v)?(!truth(($e).neutral)):v;})($weapon))){
$weapon.kills = plus(($weapon).kills,1);
for (var _v361=iter(method($local,"get","spawn_structure_every_killed_enemies",[])), _v362=0; _v362<_v361.length; _v362++) {
var _v363=_v361[_v362]; var $_ = _v363[0]; var $interval = _v363[1]; var $_ = _v363[2];
if(truth((equal(modulo(($weapon).kills,$interval),0)))){
var $spec = at(($structures).STRUCTURES,modulo("%s_%d",[($weapon).wid,($weapon).lvl]));
method(($self).turrets,"append",($structures.Structure)(($e).x,($e).y,$spec,0.05));
}
}
for (var _v364=iter(method($local,"get","effect_gain_stat_every_killed_enemies",[])), _v365=0; _v365<_v364.length; _v365++) {
var _v366=_v364[_v365]; var $_ = _v366[0]; var $interval = _v366[1]; var $rule = _v366[2];
if(truth((equal(modulo(($weapon).kills,$interval),0)))){
(($self).stats.bump)(at($rule,"stat"),at($rule,"stat_nb"));
}
}
}
($self.kill_enemy)($e,true);
}
return null;
};})("",false,null,null);
$Game.prototype._enemy_kind=function($e){
var $self=this;
var $ai = method((function(v){return truth(v)?v:"";})(($e).ai),"lower");
if(truth(($e).boss)){
return "boss";
}
if(truth((function(v){return truth(v)?v:(function(){for (var _v367=iter($RANGED_AI), _v368=0; _v368<_v367.length; _v368++) {
var $k = _v367[_v368];
if(truth((contains($ai,$k))))return true;
} return false;}());})(method($ai,"startswith","shooting")))){
return "ranged";
}
if(truth((function(v){return truth(v)?v:(function(){for (var _v369=iter($CHARGE_AI), _v370=0; _v370<_v369.length; _v370++) {
var $k = _v369[_v370];
if(truth((contains($ai,$k))))return true;
} return false;}());})(method($ai,"startswith","charging")))){
return "charge";
}
if(truth((function(v){return truth(v)?v:(function(){for (var _v371=iter($SPAWN_AI), _v372=0; _v372<_v371.length; _v372++) {
var $k = _v371[_v372];
if(truth((contains($ai,$k))))return true;
} return false;}());})(method($ai,"startswith","spawning")))){
return "spawn";
}
if(truth((equal($ai,"healer")))){
return "healer";
}
if(truth((equal($ai,"looter")))){
return "looter";
}
if(truth((contains(["slasher_egg","infected_slasher_egg","tree"],($e).eid)))){
return "static";
}
return "chase";
return null;
};
$Game.prototype._update_enemies=function($dt){
var $self=this;
for (var _v387=iter(($list)(($self).enemies)), _v388=0; _v388<_v387.length; _v388++) {
var $e = _v387[_v388];
if(truth((compare(($e).hp,0) <= 0))){
continue;
}
if(truth((compare(($e).spawn_t,0) > 0))){
$e.spawn_t = (($e).spawn_t - $dt);
continue;
}
if(truth((compare(($e).charm_until,($self).elapsed) > 0))){
var $target = ($self._nearest_enemy)(($e).x,($e).y,$e);
if(truth($target)){
var _v373=[(($target).x - ($e).x),(($target).y - ($e).y)]; var $dx = _v373[0]; var $dy = _v373[1];
var $dist = ($math.hypot)($dx,$dy);
($self._move_toward)($e,$dx,$dy,$dist,$dt);
if(truth((function(v){return truth(v)?(compare(($e).hit_cd,0) <= 0):v;})((compare($dist,plus(($target).radius,($e).radius)) < 0)))){
($self.hit_enemy)($target,($e).dmg,0,1,0,0);
$e.hit_cd = 1.0;
}
}
$e.hit_cd = (($e).hit_cd - $dt);
continue;
}
if(truth(($e).burn_left)){
$e.burn_timer = plus(($e).burn_timer,times($dt,($max)(0,plus(1,(($self.stat)("burning_cooldown_reduction") / 100.0)))));
if(truth((compare(($e).burn_timer,1.0) >= 0))){
$e.burn_timer = (($e).burn_timer - 1.0);
$e.burn_left = (($e).burn_left - 1);
var $damage = ($e).burn_damage;
for (var _v374=iter(method(($self).equipment_events,"get","burning_enemy_hp_percent_damage",[])), _v375=0; _v375<_v374.length; _v375++) {
var _v376=_v374[_v375]; var $_ = _v376[0]; var $percent = _v376[1]; var $rule = _v376[2];
var $damage = plus($damage,(times(($e).hp,(truth((function(v){return truth(v)?v:($e).elite;})(($e).boss))?at($rule,"value2"):$percent)) / 100.0));
}
($self.hit_enemy)($e,$damage,0,1,0,0);
if(truth((compare(($e).hp,0) <= 0))){
continue;
}
if(truth(($e).burn_sources)){
$e.burn_sources = ($dict)((function(){var out=[];for (var _v377=iter(method(($e).burn_sources,"items")), _v378=0; _v378<_v377.length; _v378++) {
var _v379=_v377[_v378]; var $key = _v379[0]; var _v380=_v379[1]; var $n = _v380[0]; var $amount = _v380[1];
if(truth((compare($n,1) > 0))){out.push([$key,[($n - 1),$amount]]);}
} return out;}()));
$e.burn_damage = ($sum)((function(){var out=[];for (var _v381=iter(method(($e).burn_sources,"values")), _v382=0; _v382<_v381.length; _v382++) {
var _v383=_v381[_v382]; var $_ = _v383[0]; var $amount = _v383[1];
out.push($amount);
} return out;}()));
}
if(truth((!truth(($e).burn_left)))){
var _v384=0.0; $e.burn_damage = _v384; $e.burn_timer = _v384;
}
}
}
if(truth(($e).neutral)){
$e.flash = ($max)(0.0,(($e).flash - $dt));
continue;
}
var $kind = ($e).kind;
var $decoy = (truth(($self).decoys)?($pets.decoy)($self,($e).x,($e).y):null);
var $dx = ((truth($decoy)?($decoy).x:($self).px) - ($e).x);
var $dy = ((truth($decoy)?($decoy).y:($self).py) - ($e).y);
var $d = (function(v){return truth(v)?v:1.0;})(($math.hypot)($dx,$dy));
if(truth((equal($kind,"chase")))){
($self._move_toward)($e,$dx,$dy,$d,$dt,1.0);
($self._touch_damage)($e,$d,$dt);
} else {
if(truth((equal($kind,"ranged")))){
var $want = 240.0;
if(truth((compare($d,plus($want,40)) > 0))){
($self._move_toward)($e,$dx,$dy,$d,$dt,0.85);
} else {
if(truth((compare($d,($want - 60)) < 0))){
($self._move_toward)($e,(-$dx),(-$dy),$d,$dt,0.6);
}
}
$e.cd = (($e).cd - $dt);
if(truth((function(v){return truth(v)?(compare($d,520) < 0):v;})((compare(($e).cd,0) <= 0)))){
$e.cd = plus(2.2,times((($self).rng.random)(),0.8));
($self._enemy_shoot)($e,1,320.0);
}
} else {
if(truth((equal($kind,"charge")))){
if(truth((equal(($e).state,0)))){
($self._move_toward)($e,$dx,$dy,$d,$dt,0.7);
$e.cd = (($e).cd - $dt);
if(truth((function(v){return truth(v)?(compare($d,420) < 0):v;})((compare(($e).cd,0) <= 0)))){
$e.cd = 2.6;
$e.state = 1;
$e.timer = 0.55;
$e.aim = ($math.atan2)($dy,$dx);
}
} else {
if(truth((equal(($e).state,1)))){
$e.timer = (($e).timer - $dt);
if(truth((compare(($e).timer,0) <= 0))){
$e.state = 2;
$e.timer = 0.42;
}
} else {
$e.timer = (($e).timer - $dt);
var $sp = times(($e).speed,3.4);
$e.x = plus(($e).x,times(times(($math.cos)(($e).aim),$sp),$dt));
$e.y = plus(($e).y,times(times(($math.sin)(($e).aim),$sp),$dt));
if(truth((compare(($e).timer,0) <= 0))){
$e.state = 0;
}
($self._touch_damage)($e,$d,$dt);
}
}
} else {
if(truth((equal($kind,"spawn")))){
($self._move_toward)($e,$dx,$dy,$d,$dt,0.35);
$e.cd = (($e).cd - $dt);
if(truth((compare(($e).cd,0) <= 0))){
$e.cd = 7.0;
if(truth((compare(($len)(($self).enemies),($int)(($self).enemies_target)) < 0))){
var $sub = ($self.spawn_enemy)("baby_alien",undefined,0.0);
if(truth($sub)){
$sub.x = plus(($e).x,(($self).rng.uniform)(-20,20));
$sub.y = plus(($e).y,(($self).rng.uniform)(-20,20));
}
}
}
($self._touch_damage)($e,$d,$dt);
} else {
if(truth((equal($kind,"healer")))){
if(truth((compare($d,380) > 0))){
($self._move_toward)($e,$dx,$dy,$d,$dt,0.8);
}
for (var _v385=iter(($self).enemies), _v386=0; _v386<_v385.length; _v386++) {
var $o = _v385[_v386];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare(($o).hp,attr($o,"max_hp")) >= 0);})(($o).neutral);})(($o === $e)))){
continue;
}
if(truth((function(v){return truth(v)?(compare(($abs)((($o).y - ($e).y)),220) < 0):v;})((compare(($abs)((($o).x - ($e).x)),220) < 0)))){
$o.hp = ($min)(attr($o,"max_hp"),plus(($o).hp,times(times(attr($o,"max_hp"),0.04),$dt)));
}
}
($self._touch_damage)($e,$d,$dt);
} else {
if(truth((equal($kind,"looter")))){
if(truth((compare($d,320) < 0))){
($self._move_toward)($e,(-$dx),(-$dy),$d,$dt,0.9);
} else {
$e.x = plus(($e).x,times((($self).rng.uniform)(-20,20),$dt));
$e.y = plus(($e).y,times((($self).rng.uniform)(-20,20),$dt));
}
} else {
if(truth((equal($kind,"boss")))){
var $want = 300.0;
if(truth((compare($d,$want) > 0))){
($self._move_toward)($e,$dx,$dy,$d,$dt,0.55);
}
$e.cd = (($e).cd - $dt);
if(truth((compare(($e).cd,0) <= 0))){
$e.cd = 2.4;
($self._enemy_shoot)($e,5,260.0,0.5);
}
($self._touch_damage)($e,$d,$dt);
} else {
($self._touch_damage)($e,$d,$dt);
}
}
}
}
}
}
}
$e.flash = ($max)(0.0,(($e).flash - $dt));
}
var $cells = mapping([]);
for (var _v399=iter(($self).enemies), _v400=0; _v400<_v399.length; _v400++) {
var $a = _v399[_v400];
if(truth(($a).neutral)){
continue;
}
var _v389=[($int)(floorDiv(($a).x,64)),($int)(floorDiv(($a).y,64))]; var $cx = _v389[0]; var $cy = _v389[1];
for (var _v397=iter([($cx - 1),$cx,plus($cx,1)]), _v398=0; _v398<_v397.length; _v398++) {
var $nx = _v397[_v398];
for (var _v395=iter([($cy - 1),$cy,plus($cy,1)]), _v396=0; _v396<_v395.length; _v396++) {
var $ny = _v395[_v396];
for (var _v393=iter(method($cells,"get",[$nx,$ny],[])), _v394=0; _v394<_v393.length; _v394++) {
var $b = _v393[_v394];
var _v390=[(($b).x - ($a).x),(($b).y - ($a).y)]; var $dx = _v390[0]; var $dy = _v390[1];
var $dd = plus(times($dx,$dx),times($dy,$dy));
var $rad = plus(($a).radius,($b).radius);
if(truth((compare($dd,times($rad,$rad)) >= 0))){
continue;
}
if(truth((compare($dd,1e-08) < 0))){
var _v391=[times($rad,0.35),0.0]; var $push_x = _v391[0]; var $push_y = _v391[1];
} else {
var $factor = times((($rad / ($math.sqrt)($dd)) - 1.0),0.35);
var _v392=[times($dx,$factor),times($dy,$factor)]; var $push_x = _v392[0]; var $push_y = _v392[1];
}
$a.x = (($a).x - $push_x);
$a.y = (($a).y - $push_y);
$b.x = plus(($b).x,$push_x);
$b.y = plus(($b).y,$push_y);
}
}
}
method(method($cells,"setdefault",[($int)(floorDiv(($a).x,64)),($int)(floorDiv(($a).y,64))],[]),"append",$a);
}
return null;
};
$Game.prototype._move_toward=(function(_d0){return function($e,$dx,$dy,$d,$dt,$mult){
var $self=this;
if ($mult === undefined) $mult = _d0;
if(truth((compare($d,1) < 0))){
return null;
}
var _v401=[($dx / $d),($dy / $d)]; var $tx = _v401[0]; var $ty = _v401[1];
var _v402=[($e).vx,($e).vy]; var $cx = _v402[0]; var $cy = _v402[1];
if(truth((function(v){return truth(v)?(equal($cy,0.0)):v;})((equal($cx,0.0))))){
var _v403=[$tx,$ty]; var $cx = _v403[0]; var $cy = _v403[1];
}
var $turn = times(5.0,$dt);
var $nx = plus($cx,times(($tx - $cx),($min)(1.0,$turn)));
var $ny = plus($cy,times(($ty - $cy),($min)(1.0,$turn)));
var $n = (function(v){return truth(v)?v:1.0;})(($math.hypot)($nx,$ny));
var _v404=[($nx / $n),($ny / $n)]; $e.vx = _v404[0]; $e.vy = _v404[1];
var $sp = times(times(times(($e).speed,$mult),(1 - (($e).tooth_slow / 100.0))),(truth((compare(($e).slow_until,($self).elapsed) > 0))?(1 - (($e).slow_percent / 100.0)):1));
$e.x = plus(($e).x,times(times(($e).vx,$sp),$dt));
$e.y = plus(($e).y,times(times(($e).vy,$sp),$dt));
$e.x = ($min)((($self).map_w - 16),($max)(16,($e).x));
$e.y = ($min)((($self).map_h - 16),($max)(16,($e).y));
return null;
};})(1.0);
$Game.prototype._touch_damage=function($e,$d,$dt){
var $self=this;
if(truth((compare($d,plus(($e).radius,$PLAYER_RADIUS)) > 0))){
return null;
}
$e.hit_cd = (($e).hit_cd - $dt);
if(truth((compare(($e).hit_cd,0) > 0))){
return null;
}
$e.hit_cd = ($max)(0.35,(30.0 / $TICKS));
var $decoy = (truth(($self).decoys)?($pets.decoy)($self,($e).x,($e).y):null);
if(truth((function(v){return truth(v)?(compare(($math.hypot)((($decoy).x - ($e).x),(($decoy).y - ($e).y)),plus(($e).radius,$PLAYER_RADIUS)) <= 0):v;})($decoy))){
$decoy.hp = (($decoy).hp - ($e).dmg);
} else {
if(truth((compare(($math.hypot)((($self).px - ($e).x),(($self).py - ($e).y)),plus(($e).radius,$PLAYER_RADIUS)) <= 0))){
($self.damage_player)(($e).dmg);
}
}
return null;
};
$Game.prototype._enemy_shoot=(function(_d0){return function($e,$n,$speed,$spread){
var $self=this;
if ($spread === undefined) $spread = _d0;
var $decoy = (truth(($self).decoys)?($pets.decoy)($self,($e).x,($e).y):null);
var $base = ($math.atan2)(((truth($decoy)?($decoy).y:($self).py) - ($e).y),((truth($decoy)?($decoy).x:($self).px) - ($e).x));
for (var _v406=iter(($range)($n)), _v407=0; _v407<_v406.length; _v407++) {
var $i = _v406[_v407];
var $a = (truth($spread)?plus($base,(($self).rng.uniform)((-$spread),$spread)):$base);
if(truth((compare($n,1) > 0))){
var $a = plus($base,times(($i - (($n - 1) / 2.0)),0.22));
}
var $b = ($Bullet)();
var _v405=[($e).x,($e).y]; $b.x = _v405[0]; $b.y = _v405[1];
$b.vx = times(($math.cos)($a),$speed);
$b.vy = times(($math.sin)($a),$speed);
$b.dmg = ($e).dmg;
$b.life = 3.0;
$b.enemy = true;
$b.radius = 9.0;
$b.ico = "fire_charge";
method(($self).bullets,"append",$b);
}
return null;
};})(0.25);
$Game.prototype.damage_player=(function(_d0){return function($dmg,$dodgeable){
var $self=this;
if ($dodgeable === undefined) $dodgeable = _d0;
if(truth((function(v){return truth(v)?v:(compare(($self).iframe,0) > 0);})((!equal(($self).state,"wave"))))){
return null;
}
if(truth($dodgeable)){
var $dodge = (($min)(($self.stat)("stat_dodge"),(function(v){return truth(v)?v:60.0;})(($self.stat)("dodge_cap"))) / 100.0);
if(truth((function(v){return truth(v)?(compare((($self).rng.random)(),$dodge) < 0):v;})((compare($dodge,0) > 0)))){
method(($self).texts,"append",($FloatText)(($self).px,(($self).py - 30),"\u95ea\u907f","\u00a7b"));
for (var _v408=iter(method(($self).equipment_events,"get","heal_on_dodge",[])), _v409=0; _v409<_v408.length; _v409++) {
var _v410=_v408[_v409]; var $_ = _v410[0]; var $heal = _v410[1]; var $rule = _v410[2];
if(truth((compare(times((($self).rng.random)(),100),at($rule,"chance")) < 0))){
($self._heal)($heal);
}
}
($equipment.chance_damage)($self,"dmg_on_dodge");
$self.iframe = 0.25;
return null;
}
}
if(truth((compare(($self).shields,0) > 0))){
method(($self).sound_events,"add","shield");
$self.shields = (($self).shields - 1);
$self.iframe = 0.25;
return null;
}
var $val = times($dmg,($armor_coef)(($self.armor)()));
var $val = ($max)(1.0,($round)($val));
if(truth((function(v){return truth(v)?(function(v){return truth(v)?($self).gold:v;})(($self.stat)("damage_taken_on_materials")):v;})((compare($val,($self).hp) >= 0)))){
$self.gold = ($max)(0,(($self).gold - ($max)(1,($int)(($math.ceil)(($val - ($self).hp))))));
$self.hp = (truth((compare(($self).gold,0) > 0))?1:0);
} else {
$self.hp = (($self).hp - $val);
}
method(($self).sound_events,"add","hurt");
($equipment.hurt)($self);
if(truth(method(($self).role,"get","DIE_IN_ONE_HIT"))){
$self.hp = 0;
}
for (var _v411=iter(($self).weapons), _v412=0; _v412<_v411.length; _v412++) {
var $weapon = _v411[_v412];
$weapon.hitless_since = ($self).elapsed;
}
($self._role_event)("temp_stats_on_hit",true);
for (var _v413=iter(method(($self).interval_gains,"items")), _v414=0; _v414<_v413.length; _v414++) {
var _v415=_v413[_v414]; var $key = _v415[0]; var $value = _v415[1];
($equipment.temporary)($self,$key,(-$value));
}
method(($self).interval_gains,"clear");
($equipment.timed_stats)($self,"decaying_stats_on_hit");
if(truth((compare(($self).hp,0) > 0))){
for (var _v416=iter(($range)(($int)(($self.stat)("explode_on_hit")))), _v417=0; _v417<_v416.length; _v417++) {
var $_ = _v416[_v417];
($self._role_explosion)(true);
}
}
method(($self).texts,"append",($FloatText)(($self).px,(($self).py - 30),modulo("-%d",($int)($val)),"\u00a7c"));
var $pct = ($val / ($max)(1.0,attr($self,"max_hp")));
$self.iframe = ($min)(0.4,($max)(0.2,(times($pct,0.4) / 0.15)));
return null;
};})(true);
$Game.prototype._first_projectile_hit=function($bullet,$starts,$dt,$elapsed,$travel){
var $self=this;
var $target = null;
var $first = $travel;
for (var _v424=iter(($self).enemies), _v425=0; _v425<_v424.length; _v425++) {
var $e = _v424[_v425];
if(truth((function(v){return truth(v)?(contains(($bullet).hit_targets,$e)):v;})(($bullet).hit_targets))){
continue;
}
var $start = method($starts,"get",$e);
if(truth(($start === null))){
var _v418=[($e).x,($e).y,0.0,0.0]; var $ex = _v418[0]; var $ey = _v418[1]; var $evx = _v418[2]; var $evy = _v418[3];
} else {
var _v419=[((($e).x - at($start,0)) / $dt),((($e).y - at($start,1)) / $dt)]; var $evx = _v419[0]; var $evy = _v419[1];
var _v420=[plus(at($start,0),times($evx,$elapsed)),plus(at($start,1),times($evy,$elapsed))]; var $ex = _v420[0]; var $ey = _v420[1];
}
var _v421=[(($bullet).x - $ex),(($bullet).y - $ey)]; var $dx = _v421[0]; var $dy = _v421[1];
var _v422=[(($bullet).vx - $evx),(($bullet).vy - $evy)]; var $vx = _v422[0]; var $vy = _v422[1];
var $radius = plus(($e).radius,($bullet).radius);
if(truth((function(v){return truth(v)?v:(compare(($abs)($dy),plus($radius,times(($abs)($vy),$first))) > 0);})((compare(($abs)($dx),plus($radius,times(($abs)($vx),$first))) > 0)))){
continue;
}
var $gap = (plus(times($dx,$dx),times($dy,$dy)) - times($radius,$radius));
var $contact = 0.0;
if(truth((compare($gap,0) > 0))){
var $approach = (-plus(times($dx,$vx),times($dy,$vy)));
if(truth((compare($approach,0) <= 0))){
continue;
}
var $disc = (times($approach,$approach) - times(plus(times($vx,$vx),times($vy,$vy)),$gap));
if(truth((compare($disc,0) < 0))){
continue;
}
var $contact = ($gap / plus($approach,($math.sqrt)($disc)));
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(compare($contact,$first) < 0);})(($target === null)):v;})((compare($contact,$first) <= 0)))){
var _v423=[$e,$contact]; var $target = _v423[0]; var $first = _v423[1];
}
}
return [$target,$first];
return null;
};
$Game.prototype._advance_player_bullet=function($b,$dt,$starts){
var $self=this;
var $elapsed = 0.0;
var $boomerang = (equal(($b).weapon_id,"weapon_boomerang"));
while(truth((function(v){return truth(v)?(compare(($b).life,0) > 0):v;})((compare($elapsed,$dt) < 0)))){
var $travel = ($min)(($dt - $elapsed),($b).life);
var $catch_time = ($float)("inf");
if(truth(($b).returning)){
var _v426=[(($self).px - ($b).x),(($self).py - ($b).y)]; var $dx = _v426[0]; var $dy = _v426[1];
var $distance = ($math.hypot)($dx,$dy);
if(truth((compare($distance,$PLAYER_RADIUS) <= 0))){
return false;
}
var $speed = ($math.hypot)(($b).vx,($b).vy);
var _v427=[(times($speed,$dx) / $distance),(times($speed,$dy) / $distance)]; $b.vx = _v427[0]; $b.vy = _v427[1];
var $catch_time = (($distance - $PLAYER_RADIUS) / $speed);
var $travel = ($min)($travel,$catch_time);
}
var $edge = ($float)("inf");
if(truth(($b).vx)){
var $edge = (((truth((compare(($b).vx,0) > 0))?($self).map_w:0) - ($b).x) / ($b).vx);
}
if(truth(($b).vy)){
var $edge = ($min)($edge,(((truth((compare(($b).vy,0) > 0))?($self).map_h:0) - ($b).y) / ($b).vy));
}
var $travel = ($max)(0.0,($min)($travel,$edge));
var _v428=(truth(($b).spent)?[null,$travel]:($self._first_projectile_hit)($b,$starts,$dt,$elapsed,$travel)); var $hit = _v428[0]; var $used = _v428[1];
var _v429=[($b).x,($b).y]; var $ox = _v429[0]; var $oy = _v429[1];
$b.x = plus(($b).x,times(($b).vx,$used));
$b.y = plus(($b).y,times(($b).vy,$used));
if(truth(($b).slow_area)){
var _v430=[(($b).x - $ox),(($b).y - $oy)]; var $dx = _v430[0]; var $dy = _v430[1];
var $length = plus(times($dx,$dx),times($dy,$dy));
for (var _v432=iter(($self).enemies), _v433=0; _v433<_v432.length; _v433++) {
var $enemy = _v432[_v433];
var $part = (truth($length)?($min)(1,($max)(0,(plus(times((($enemy).x - $ox),$dx),times((($enemy).y - $oy),$dy)) / $length))):0);
if(truth((compare(($math.hypot)(((($enemy).x - $ox) - times($dx,$part)),((($enemy).y - $oy) - times($dy,$part))),plus(($enemy).radius,45)) < 0))){
var _v431=[50,plus(($self).elapsed,0.2)]; $enemy.slow_percent = _v431[0]; $enemy.slow_until = _v431[1];
}
}
}
$b.life = (($b).life - $used);
var $elapsed = plus($elapsed,$used);
if(truth(($hit === null))){
if(truth((function(v){return truth(v)?(compare(($b).life,0) > 0):v;})((compare($used,($min)($edge,$catch_time)) < 0)))){
return true;
}
if(truth((function(v){return truth(v)?(!truth(($b).returning)):v;})($boomerang))){
var _v434=[true,false]; $b.returning = _v434[0]; $b.spent = _v434[1];
$b.hit_targets = null;
$b.life = plus(0.8,(($math.hypot)((($self).px - ($b).x),(($self).py - ($b).y)) / ($math.hypot)(($b).vx,($b).vy)));
continue;
}
return false;
}
if(truth((function(v){return truth(v)?($b).source_weapon:v;})((equal(($b).weapon_id,"weapon_sticky_grenade"))))){
var $radius = times(60,at([1.1,1.2,1.35,1.5],((($b).source_weapon).lvl - 1)));
method(($self).sticky_hits,"append",[plus(($self).elapsed,0.4),$hit,$b,$radius]);
return false;
}
($self.hit_enemy)($hit,($b).dmg,(truth(($b).crit)?1.0:0.0),1.0,($b).lifesteal,($b).knockback,($b).weapon_id,undefined,($b).source_weapon,($b).arrow_stat);
if(truth((function(v){return truth(v)?(compare(($hit).hp,0) > 0):v;})(($b).pet_kind))){
($pets.on_hit)($self,$hit,($b).pet_kind,($b).origin);
}
if(truth((function(v){return truth(v)?(compare(($hit).hp,0) > 0):v;})(($b).construct))){
if(truth(method(($b).construct,"get","burn"))){
var _v435=at(($b).construct,"burn"); var $ticks = _v435[0]; var $damage = _v435[1]; var $ratio = _v435[2];
($equipment.ignite)($self,$hit,["turret",($b).origin],$ticks,plus($damage,times(($self.stat)("stat_engineering"),$ratio)));
}
if(truth((equal(at(($b).construct,"type"),"turret_damage_taken")))){
var $old = (truth((compare(($hit).vulnerable_until,($self).elapsed) > 0))?($hit).vulnerability:0);
$hit.vulnerability = ($min)(30,plus($old,10));
$hit.vulnerable_until = plus(($self).elapsed,5);
}
}
var $radius = method(($strikes).BLAST_RADIUS,"get",($b).weapon_id);
if(truth((function(v){return truth(v)?($radius === null):v;})(($b).source_weapon))){
var $events = method((($b).source_weapon.rec)(),"get","events",mapping([]));
var $rules = (function(v){return truth(v)?v:(function(v){return truth(v)?v:[];})(method($events,"get","effect_explode_custom"));})(method($events,"get","effect_explode"));
if(truth((function(){for (var _v436=iter($rules), _v437=0; _v437<_v436.length; _v437++) {
var _v438=_v436[_v437]; var $_ = _v438[0]; var $_ = _v438[1]; var $rule = _v438[2];
if(truth((compare((($self).rng.random)(),method($rule,"get","chance",1)) < 0)))return true;
} return false;}()))){
($equipment.splash)($self,$hit,($b).dmg,70);
}
}
if(truth($radius)){
method(($self).sound_events,"add","blast");
var $radius = times($radius,($max)(0,plus(1.0,(($self.stat)("explosion_size") / 100.0))));
var $splash = times(($b).dmg,0.45);
($self.blast_hits)(($hit).x,($hit).y,$splash,$radius,$hit,($b).weapon_id,false,undefined,($int)((function(v){return truth(v)?(compare(($hit).hp,0) <= 0):v;})((!truth(($hit).neutral)))));
}
if(truth((compare(($b).bounce,0) > 0))){
var $target = ($self._nearest_enemy)(($b).x,($b).y,$hit);
if(truth(($target === null))){
if(truth($boomerang)){
$b.spent = true;
continue;
}
return false;
}
var $angle = ($math.atan2)((($target).y - ($b).y),(($target).x - ($b).x));
var $speed = ($math.hypot)(($b).vx,($b).vy);
var _v439=[times(($math.cos)($angle),$speed),times(($math.sin)($angle),$speed)]; $b.vx = _v439[0]; $b.vy = _v439[1];
$b.bounce = (($b).bounce - 1);
$b.dmg = ($max)(1.0,times(($b).dmg,(1.0 - ($min)(0.9,($b).bnd))));
$b.life = ($max)(($b).life,0.6);
$b.hit_targets = $set([$hit]);
} else {
if(truth((compare(($b).pierce,0) > 0))){
$b.pierce = (($b).pierce - 1);
$b.dmg = ($max)(1.0,times(($b).dmg,(1.0 - ($min)(0.9,($b).prd))));
if(truth((($b).hit_targets === null))){
$b.hit_targets = ($set)();
}
method(($b).hit_targets,"add",$hit);
} else {
if(truth($boomerang)){
$b.spent = true;
} else {
return false;
}
}
}
}
return (compare(($b).life,0) > 0);
return null;
};
$Game.prototype._update_bullets=(function(_d0,_d1){return function($dt,$starts,$enemy_dt){
var $self=this;
if ($starts === undefined) $starts = _d0;
if ($enemy_dt === undefined) $enemy_dt = _d1;
if(truth(($starts === null))){
var $starts = mapping([]);
}
var $alive = [];
var $enemy_dt = (truth(($enemy_dt === null))?$dt:$enemy_dt);
for (var _v443=iter(($self).bullets), _v444=0; _v444<_v443.length; _v444++) {
var $b = _v443[_v444];
if(truth((!truth(($b).enemy)))){
if(truth(($self._advance_player_bullet)($b,$dt,$starts))){
method($alive,"append",$b);
}
continue;
}
$b.life = (($b).life - $enemy_dt);
if(truth((compare(($b).life,0) <= 0))){
continue;
}
var _v440=[plus(($b).x,times(($b).vx,$enemy_dt)),plus(($b).y,times(($b).vy,$enemy_dt))]; var $nx = _v440[0]; var $ny = _v440[1];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare($ny,($self).map_h) > 0);})((compare($nx,($self).map_w) > 0));})((compare($ny,0) < 0));})((compare($nx,0) < 0)))){
continue;
}
if(truth((function(v){return truth(v)?(compare(($math.hypot)(($nx - ($self).px),($ny - ($self).py)),plus($PLAYER_RADIUS,75)) < 0):v;})(($self).deflect))){
var $target = ($self._nearest_enemy)($nx,$ny);
if(truth($target)){
var _v441=($self).deflect; var $base = _v441[0]; var $ratio = _v441[1];
var $a = ($math.atan2)((($target).y - $ny),(($target).x - $nx));
($equipment.projectile)($self,$nx,$ny,$a,plus($base,times($ratio,($self.stat)("stat_ranged_damage"))));
continue;
}
}
if(truth((function(v){return truth(v)?($pets.intercept)($self,$b,$nx,$ny):v;})(($self).pets))){
continue;
}
if(truth((compare(($math.hypot)(($nx - ($self).px),($ny - ($self).py)),plus($PLAYER_RADIUS,($b).radius)) < 0))){
($self.damage_player)(($b).dmg);
continue;
}
var _v442=[$nx,$ny]; $b.x = _v442[0]; $b.y = _v442[1];
method($alive,"append",$b);
}
$self.bullets = $alive;
return null;
};})(null,null);
$Game.prototype._nearest_enemy=(function(_d0){return function($x,$y,$ignore){
var $self=this;
if ($ignore === undefined) $ignore = _d0;
var _v445=[null,1e+18]; var $best = _v445[0]; var $bd = _v445[1];
for (var _v447=iter(($self).enemies), _v448=0; _v448<_v447.length; _v448++) {
var $e = _v447[_v448];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare(($e).charm_until,($self).elapsed) > 0);})(($e).neutral);})((compare(($e).hp,0) <= 0));})(($e === $ignore)))){
continue;
}
var $d = plus(Math.pow((($e).x - $x),2),Math.pow((($e).y - $y),2));
if(truth((compare($d,$bd) < 0))){
var _v446=[$e,$d]; var $best = _v446[0]; var $bd = _v446[1];
}
}
return $best;
return null;
};})(null);
$Game.prototype.kill_enemy=(function(_d0){return function($e,$drop){
var $self=this;
if ($drop === undefined) $drop = _d0;
if(truth((!contains(($self).enemies,$e)))){
return null;
}
method(($self).enemies,"remove",$e);
if(truth($drop)){
if(truth((!truth(($e).neutral)))){
$self.kills = plus(($self).kills,1);
if(truth((function(v){return truth(v)?(compare((($self).elapsed - ($e).born_at),15) <= 0):v;})((function(v){return truth(v)?v:($e).elite;})(($e).boss)))){
(($self).challenges.peak)("fast_boss",1);
}
} else {
if(truth((equal(($e).eid,"tree")))){
($self).challenges.trees = plus((($self).challenges).trees,1);
}
}
($equipment.killed)($self,$e);
if(truth((!truth(($e).neutral)))){
if(truth((function(v){return truth(v)?(compare(times((($self).rng.random)(),100),($self.stat)("heal_on_kill")) < 0):v;})(($self.stat)("heal_on_kill")))){
($self._heal)(1);
}
($equipment.chance_damage)($self,"dmg_when_death");
}
}
if(truth((function(v){return truth(v)?$drop:v;})(($e).boss))){
$self.dead_boss = 1;
}
if(truth((!truth($drop)))){
return null;
}
if(truth(($e).boss)){
var $chance = 1.0;
} else {
var $chance = (truth((compare(($self).wave,5) < 0))?1.0:($max)(0.5,(1.0 - times(($self).wave,0.015))));
}
var $value = times(($float)(attr($e,"value")),plus(plus(1.0,(($self.stat)("gold_drops") / 100.0)),(($self.stat)("enemy_gold_drops") / 100.0)));
var $value = ($max)($value,times($MIN_GOLD_CHANCE,($float)(attr($e,"value"))));
var $value = times($value,plus(1.0,(($self.stat)("stat_luck") / 400.0)));
if(truth((compare((($self).rng.random)(),$chance) <= 0))){
var $count = ($int)(($math.floor)($value));
if(truth((compare((($self).rng.random)(),($value - $count)) <= 0))){
var $count = plus($count,1);
}
($self.spawn_gold)($count,($e).x,($e).y);
}
var $luck = (($self.stat)("stat_luck") / 100.0);
if(truth(($e).neutral)){
($self.spawn_consumable)(($e).x,($e).y,1);
if(truth((compare((($self).rng.random)(),($e).item_chance) < 0))){
var $crate_x = (truth((compare(($e).x,(($self).map_w / 2.0)) < 0))?plus(($e).x,28):(($e).x - 28));
($self.spawn_consumable)($crate_x,($e).y,2);
}
} else {
if(truth((function(v){return truth(v)?($e).boss:v;})((compare(($e).item_chance,1.0) >= 0)))){
($self.spawn_consumable)(($e).x,($e).y,2);
} else {
if(truth((compare((($self).rng.random)(),($min)(1.0,times(times(($e).loot_chance,plus(1.0,$luck)),plus(1,($self.stat)("enemy_fruit_drops"))))) <= 0))){
($self.spawn_consumable)(($e).x,($e).y,1);
} else {
if(truth((compare((($self).rng.random)(),($min)(1.0,times(($e).item_chance,plus(1.0,$luck)))) <= 0))){
($self.spawn_consumable)(($e).x,($e).y,2);
}
}
}
}
return null;
};})(true);
$Game.prototype.spawn_gold=function($count,$x,$y){
var $self=this;
var $piles = null;
if(truth((compare(plus(($len)(($self).golds),$count),$MAX_GOLD) > 0))){
var $piles = (function(){var out=[];for (var _v449=iter(($self).golds), _v450=0; _v450<_v449.length; _v450++) {
var $g = _v449[_v450];
if(truth((equal(($g).kind,0)))){out.push($g);}
} return out;}());
}
for (var _v452=iter(($range)($count)), _v453=0; _v453<_v452.length; _v453++) {
var $_ = _v452[_v453];
if(truth((function(v){return truth(v)?(compare(($len)($piles),$MAX_GOLD) >= 0):v;})(($piles !== null)))){
var $g = (($self).rng.choice)($piles);
$g.value = plus(attr($g,"value"),1);
continue;
}
var $g = ($Gold)();
var _v451=[$x,$y]; $g.x = _v451[0]; $g.y = _v451[1];
var $a = (($self).rng.uniform)(0,times(($math).pi,2));
var $r = (($self).rng.uniform)(20,90);
$g.vx = times(times(($math.cos)($a),$r),2.2);
$g.vy = times(times(($math.sin)($a),$r),2.2);
$g.kind = 0;
method(($self).golds,"append",$g);
if(truth(($piles !== null))){
method($piles,"append",$g);
}
}
return null;
};
$Game.prototype.spawn_consumable=function($x,$y,$kind){
var $self=this;
var $g = ($Gold)();
var _v454=[$x,$y]; $g.x = _v454[0]; $g.y = _v454[1];
$g.kind = $kind;
$g.value = 1;
method(($self).golds,"append",$g);
return null;
};
$Game.prototype._update_golds=function($dt){
var $self=this;
var $keep = [];
var $radius = ($max)(30.0,times($PICKUP_BASE_RADIUS,plus(1.0,(($self.stat)("pickup_range") / 100.0))));
for (var _v455=iter(($self).golds), _v456=0; _v456<_v455.length; _v456++) {
var $g = _v455[_v456];
$g.t = plus(($g).t,$dt);
var $dx = (($self).px - ($g).x);
var $dy = (($self).py - ($g).y);
var $d = (function(v){return truth(v)?v:1.0;})(($math.hypot)($dx,$dy));
if(truth((equal(($g).kind,0)))){
if(truth((compare($d,26) < 0))){
($self.pickup)($g);
continue;
}
if(truth((compare($d,$radius) < 0))){
var $speed = plus(500.0,($min)(1200.0,times(($g).t,600.0)));
$g.x = plus(($g).x,times(times(($dx / $d),$speed),$dt));
$g.y = plus(($g).y,times(times(($dy / $d),$speed),$dt));
} else {
$g.x = plus(($g).x,times(($g).vx,$dt));
$g.y = plus(($g).y,times(($g).vy,$dt));
$g.vx = times(($g).vx,0.86);
$g.vy = times(($g).vy,0.86);
}
} else {
if(truth((compare($d,34) < 0))){
($self.pickup)($g);
continue;
}
if(truth((compare($d,$radius) < 0))){
$g.x = plus(($g).x,times(times(($dx / $d),420.0),$dt));
$g.y = plus(($g).y,times(times(($dy / $d),420.0),$dt));
}
}
method($keep,"append",$g);
}
$self.golds = $keep;
return null;
};
$Game.prototype.pickup=function($g){
var $self=this;
method(($self).sound_events,"add",at(["material","apple","crate"],($g).kind));
if(truth((equal(($g).kind,0)))){
var $val = attr($g,"value");
if(truth((compare((($self).rng.random)(),(($self.stat)("chance_double_gold") / 100.0)) <= 0))){
var $val = times($val,2);
}
$self.gold = plus(($self).gold,$val);
($self).challenges.materials = plus((($self).challenges).materials,$val);
($self.gain_xp)($val);
for (var _v457=iter(($self).weapons), _v458=0; _v458<_v457.length; _v458++) {
var $weapon = _v457[_v458];
if(truth((contains(method(($weapon.rec)(),"get","events",mapping([])),"reload_when_pickup_gold")))){
$weapon.cd = 0;
}
}
($equipment.chance_damage)($self,"dmg_when_pickup_gold");
for (var _v459=iter(method(($self).role,"get","dmg_when_pickup_gold",[])), _v460=0; _v460<_v459.length; _v460++) {
var _v461=_v459[_v460]; var $stat = _v461[0]; var $percent = _v461[1];
if(truth((compare((($self).rng.random)(),0.75) < 0))){
($self._random_stat_hit)(plus(1,(times(($self.stat)($stat),$percent) / 100.0)));
}
}
if(truth((compare((($self).rng.random)(),(($self.stat)("heal_when_pickup_gold") / 100.0)) <= 0))){
($self._heal)(1);
}
} else {
($self).challenges.consumables = plus((($self).challenges).consumables,1);
if(truth((compare(($self).hp,attr($self,"max_hp")) >= 0))){
($self._role_event)("consumable_stats_while_max");
($self._role_event)("temp_consumable_stats_while_max",true);
}
($equipment.timed_stats)($self,"decaying_stats_on_consumable");
for (var _v462=iter(($range)(($int)(($self.stat)("explode_on_consumable")))), _v463=0; _v463<_v462.length; _v463++) {
var $_ = _v462[_v463];
($self._role_explosion)(false);
}
for (var _v464=iter(method(($self).equipment_events,"get","explode_on_consumable",[])), _v465=0; _v465<_v464.length; _v465++) {
var _v466=_v464[_v465]; var $_ = _v466[0]; var $_ = _v466[1]; var $rule = _v466[2];
if(truth((compare((($self).rng.random)(),at($rule,"chance")) < 0))){
($equipment.blast)($self,($self).px,($self).py,plus(10,attr($self,"max_hp")),90);
}
}
if(truth((equal(($g).kind,2)))){
for (var _v467=iter(method(($self).equipment_events,"get","extra_item_in_crate",[])), _v468=0; _v468<_v467.length; _v468++) {
var _v469=_v467[_v468]; var $item = _v469[0]; var $chance = _v469[1]; var $_ = _v469[2];
if(truth((compare(times((($self).rng.random)(),100),$chance) < 0))){
var $slot = (truth((equal($item,"random")))?($self._roll_item_slot)():mapping([["id",$item]]));
if(truth($slot)){
($self._add_item)(at($slot,"id"));
}
}
}
$self.gold = plus(($self).gold,plus(($int)(times(10,plus(1.0,(($self.stat)("recycling_gains") / 25.0)))),($int)(($self.stat)("item_box_gold"))));
}
var $amount = plus(3,($self.stat)("consumable_heal"));
var $duration = ($self.stat)("consumable_heal_over_time");
if(truth((compare($duration,0) > 0))){
method(($self).scheduled_heal,"append",[$duration,($amount / $duration)]);
var $healed = 0;
} else {
var $healed = ($self._heal)($amount);
}
if(truth($healed)){
method(($self).texts,"append",($FloatText)(($self).px,(($self).py - 34),modulo("+%d",($int)($healed)),"\u00a7a"));
}
}
return null;
};
$Game.prototype._xp_threshold=function(){
var $self=this;
return ($max)(1,($round)(times(Math.pow(plus(($self).level,4),2),plus(1,(($self.stat)("next_level_xp_needed") / 100.0)))));
return null;
};
$Game.prototype.gain_xp=function($amount){
var $self=this;
var $mult = ($max)(0,plus(1.0,(($self.stat)("xp_gain") / 100.0)));
$self.xp = plus(($self).xp,times($amount,$mult));
while(truth((compare(($self).xp,($self).next_xp) >= 0))){
$self.xp = (($self).xp - ($self).next_xp);
$self.level = plus(($self).level,1);
if(truth((compare(($self).wave,6) < 0))){
(($self).challenges.peak)("early_level",($self).level);
}
method(($self).sound_events,"add","level");
$self.next_xp = ($self._xp_threshold)();
($self._role_event)("stats_on_level_up");
(($self).stats.bump)("stat_max_hp",1.0);
if(truth((!truth(($self.stat)("no_heal"))))){
$self.hp = ($min)(attr($self,"max_hp"),plus(($self).hp,1.0));
}
var $slot_cap = ($self.stat)("weapon_slot_upgrades");
if(truth((function(v){return truth(v)?(compare(($self.stat)("weapon_slot"),$slot_cap) < 0):v;})($slot_cap))){
(($self).stats.add_rule)("weapon_slot",1);
} else {
$self.pending = plus(($self).pending,1);
$self.pending_levels = plus(($self).pending_levels,1);
}
}
return null;
};
$Game.prototype._update_spawner=function($dt){
var $self=this;
$self.tree_time = (($self).tree_time - $dt);
if(truth((compare(($self).tree_time,0) <= 0))){
$self.tree_time = plus(($self).tree_time,10.0);
for (var _v470=iter(($range)(plus(1,($int)(($self.stat)("trees"))))), _v471=0; _v471<_v470.length; _v471++) {
var $_ = _v470[_v471];
if(truth((compare((($self).rng.random)(),0.33) < 0))){
($self.spawn_enemy)("tree");
}
}
}
$self.spawn_t = (($self).spawn_t - $dt);
if(truth((function(v){return truth(v)?($self).spawn_queue:v;})((compare(($self).spawn_t,0) <= 0)))){
$self.spawn_t = 0.05;
var $req = method(($self).spawn_queue,"pop",0);
($self.spawn_enemy)(at($req,"eid"),method($req,"get","edge",false),method($req,"get","dist",0.0));
}
$self.group_t = plus(($self).group_t,$dt);
if(truth((compare(($self).group_t,0.25) < 0))){
return null;
}
$self.group_t = 0.0;
var $elapsed = ($self).elapsed;
for (var _v472=iter(($self).wave_groups), _v473=0; _v473<_v472.length; _v473++) {
var $grp = _v472[_v473];
var $g = at($grp,"g");
var $timing = at($g,1);
var $repeat = at($g,2);
var $interval = at($g,3);
var $reduce = at($g,4);
var $min_iv = at($g,5);
if(truth((!truth(at($grp,"done"))))){
if(truth((compare($elapsed,$timing) >= 0))){
put($grp,"done",true);
($self._spawn_from_group)($grp);
if(truth((compare($repeat,0) > 0))){
put($grp,"next",plus((($self).time_left - ($max)(0.0,($elapsed - $timing))),$interval));
put($grp,"next",(($self).time_left - $interval));
put($grp,"left",($repeat - 1));
put($grp,"iv",$interval);
} else {
put($grp,"left",0);
}
}
} else {
if(truth((function(v){return truth(v)?(compare(at($grp,"left"),0) > 0):v;})(at($grp,"left")))){
if(truth((compare(($self).time_left,at($grp,"next")) <= 0))){
($self._spawn_from_group)($grp);
put($grp,"left",(at($grp,"left") - 1));
put($grp,"iv",($max)($min_iv,(at($grp,"iv") - $reduce)));
put($grp,"next",(at($grp,"next") - at($grp,"iv")));
}
}
}
}
return null;
};
$Game.prototype.end_wave=function(){
var $self=this;
(($self).challenges.sample)($self);
if(truth((compare(0,($self).hp) < 0 && compare(($self).hp,1) <= 0))){
(($self).challenges.peak)("one_hp",1);
}
$self.cleared_wave = ($max)(($self).cleared_wave,($self).wave);
method(($self).sound_events,"add","clear");
$self.state = "levelup";
var $survivors = ($sum)((function(){var out=[];for (var _v474=iter(($self).enemies), _v475=0; _v475<_v474.length; _v475++) {
var $e = _v474[_v475];
out.push((function(v){return truth(v)?(compare(($e).hp,0) > 0):v;})((!truth(($e).neutral))));
} return out;}()));
var $reward = ($int)(($round)((times($survivors,($self.stat)("pacifist")) / 100.0)));
$self.gold = plus(($self).gold,$reward);
($self.gain_xp)($reward);
($self._role_event)("stats_end_of_wave");
($pets.end_wave)($self);
for (var _v476=iter(($list)(($self).enemies)), _v477=0; _v477<_v476.length; _v477++) {
var $e = _v476[_v477];
($self.kill_enemy)($e,false);
}
$self.enemies = [];
$self.mines = [];
$self.turrets = [];
$self.bullets = [];
for (var _v478=iter(($self).golds), _v479=0; _v479<_v478.length; _v479++) {
var $g = _v478[_v479];
if(truth((equal(($g).kind,0)))){
($self).challenges.materials = plus((($self).challenges).materials,attr($g,"value"));
$self.gold = plus(($self).gold,attr($g,"value"));
($self.gain_xp)(attr($g,"value"));
}
}
$self.golds = [];
var $h = ($self.stat)("stat_harvesting");
if(truth($h)){
var $val = ($int)(($round)($h));
if(truth((compare($val,0) >= 0))){
$self.gold = plus(($self).gold,$val);
($self.gain_xp)($val);
} else {
$self.gold = ($max)(0,plus(($self).gold,$val));
}
}
for (var _v480=iter(method(($self).role,"get","convert_stats_end_of_wave",[])), _v481=0; _v481<_v480.length; _v481++) {
var _v482=_v480[_v481]; var $_ = _v482[0]; var $price = _v482[1];
var $chunks = ($int)((times(($self).gold,0.5) / $price));
$self.gold = (($self).gold - times($chunks,$price));
(($self).stats.bump)("stat_max_hp",$chunks);
}
if(truth((function(v){return truth(v)?(!truth(($self).endless)):v;})((equal(($self).wave,($self).total_waves))))){
($self.finish)(true);
} else {
($self.open_levelup)();
}
return null;
};
$Game.prototype.open_levelup=function(){
var $self=this;
$self.state = "levelup";
if(truth((compare(($self).pending_levels,0) <= 0))){
($self.open_shop)();
return null;
}
$self.choices = ($self._roll_upgrades)();
if(truth((!truth(($self).choices)))){
$self.pending_levels = 0;
($self.open_shop)();
}
return null;
};
$Game.prototype._roll_upgrades=function(){
var $self=this;
var $pool = [];
for (var _v483=iter(($T).UPGRADES), _v484=0; _v484<_v483.length; _v484++) {
var $uid = _v483[_v484];
if(truth((function(v){return truth(v)?v:(contains(($self).banned_upgrades,$uid));})((contains(($self).taken_upgrades,$uid))))){
continue;
}
method($pool,"append",$uid);
}
if(truth((!truth($pool)))){
return [];
}
var $tier = ($self._upgrade_tier)();
var $out = [];
var $tries = 0;
while(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare($tries,60) < 0):v;})($pool):v;})((compare(($len)($out),$UPGRADE_CHOICES) < 0)))){
var $tries = plus($tries,1);
var $uid = (($self).rng.choice)($pool);
var $lvl = 1;
var $levels = at(at(($T).UPGRADES,$uid),1);
if(truth((contains($levels,plus($tier,1))))){
var $lvl = plus($tier,1);
} else {
if(truth($levels)){
var $lvl = ($max)($levels);
}
}
method($out,"append",[$uid,$lvl]);
method($pool,"remove",$uid);
}
return $out;
return null;
};
$Game.prototype._upgrade_tier=function(){
var $self=this;
var $lv = (($self).level - ($max)(0,(($self).pending_levels - 1)));
if(truth((function(v){return truth(v)?(equal(modulo($lv,5),0)):v;})($lv))){
return 3;
}
if(truth((compare($lv,12) >= 0))){
return 2;
}
if(truth((compare($lv,6) >= 0))){
return 1;
}
return 0;
return null;
};
$Game.prototype.choose_upgrade=function($idx){
var $self=this;
if(truth((function(v){return truth(v)?v:(compare($idx,($len)(($self).choices)) >= 0);})((compare($idx,0) < 0)))){
return null;
}
var _v485=at(($self).choices,$idx); var $uid = _v485[0]; var $lvl = _v485[1];
var $u = at(($T).UPGRADES,$uid);
var $rec = (function(v){return truth(v)?v:(truth(at($u,1))?at(($list)(method(at($u,1),"values")),0):null);})(method(at($u,1),"get",$lvl));
if(truth($rec)){
for (var _v486=iter(at($rec,1)), _v487=0; _v487<_v486.length; _v487++) {
var _v488=_v486[_v487]; var $k = _v488[0]; var $v = _v488[1];
(($self).stats.bump)($k,times($v,plus(1,(($self.stat)("level_upgrades_modifications") / 100.0))));
}
}
method(($self).taken_upgrades,"add",$uid);
method(($self).sound_events,"add","upgrade");
method(($self).upgrades_taken,"append",[$uid,$lvl]);
$self.pending_levels = (($self).pending_levels - 1);
$self.pending = (($self).pending - 1);
($self._heal)(1);
if(truth((compare(($self).pending_levels,0) > 0))){
$self.choices = ($self._roll_upgrades)();
if(truth((!truth(($self).choices)))){
($self.open_shop)();
}
return null;
}
($self.open_shop)();
return null;
};
$Game.prototype._tier_roll=function($wave){
var $self=this;
var $luck = (($self.stat)("stat_luck") / 100.0);
var $rand = (($self).rng.random)();
var $tiers = [[3,7,0.0023,0.08],[2,3,0.02,0.25],[1,1,0.06,0.6]];
for (var _v489=iter($tiers), _v490=0; _v490<_v489.length; _v490++) {
var _v491=_v489[_v490]; var $tier = _v491[0]; var $minw = _v491[1]; var $bonus = _v491[2]; var $cap = _v491[3];
var $base = ($max)(0.0,times((($wave - 1) - $minw),$bonus));
if(truth((compare($luck,0) >= 0))){
var $extra = times($base,plus(1.0,$luck));
} else {
var $extra = ($base / plus(1.0,($abs)($luck)));
}
if(truth((compare($rand,($min)($extra,$cap)) <= 0))){
return $tier;
}
}
return 0;
return null;
};
$Game.prototype._price=(function(_d0,_d1){return function($base_value,$wave,$is_weapon,$item_discount){
var $self=this;
if ($is_weapon === undefined) $is_weapon = _d0;
if ($item_discount === undefined) $item_discount = _d1;
var $value = ($float)($base_value);
if(truth($is_weapon)){
var $value = times($value,plus(1.0,(($self.stat)("weapons_price") / 100.0)));
}
var $factor = plus(1.0,(plus(($self.stat)("items_price"),$item_discount) / 100.0));
return ($int)(($max)(1.0,times(plus(plus($value,$wave),times(times($value,$wave),0.1)),$factor)));
return null;
};})(false,0);
$Game.prototype.shop_cost=function($material_price){
var $self=this;
return (truth(($self.stat)("hp_shop"))?($int)(($math.ceil)(($material_price / 20.0))):$material_price);
return null;
};
$Game.prototype.can_afford=function($material_price){
var $self=this;
if(truth(($self.stat)("hp_shop"))){
return (compare(attr($self,"max_hp"),($self.shop_cost)($material_price)) > 0);
}
return (compare(($self).gold,$material_price) >= 0);
return null;
};
$Game.prototype._pay_for_offer=function($material_price){
var $self=this;
(($self).challenges.peak)("wallet",($self).gold);
if(truth(($self.stat)("hp_shop"))){
(($self).stats.bump)("stat_max_hp",(-($self.shop_cost)($material_price)));
$self.hp = ($min)(($self).hp,attr($self,"max_hp"));
} else {
$self.gold = (($self).gold - $material_price);
}
return null;
};
$Game.prototype.open_shop=function(){
var $self=this;
$self.state = "shop";
($equipment.on_shop_open)($self);
$self.reroll_count = 0;
$self.free_rerolls_used = 0;
$self.shop = (function(){var out=[];for (var _v492=iter(($self).shop), _v493=0; _v493<_v492.length; _v493++) {
var $slot = _v492[_v493];
if(truth(method($slot,"get","locked"))){out.push($slot);}
} return out;}());
($self._fill_shop)();
$self.hp = ($min)(attr($self,"max_hp"),($self).hp);
return null;
};
$Game.prototype._fill_shop=function(){
var $self=this;
var $stock = ($self._replace_excess_offers)();
var $need = ($SHOP_SLOTS - ($len)(($self).shop));
var $wave = ($max)(1,($self).wave);
var $guaranteed = 0;
if(truth((compare($wave,2) <= 0))){
var $guaranteed = 2;
} else {
if(truth((compare($wave,5) <= 0))){
var $guaranteed = 1;
}
}
var $guaranteed = ($max)($guaranteed,($int)(($self.stat)("minimum_weapons_in_shop")));
var $reserved = mapping([]);
for (var _v494=iter(method(($self).role,"get","guaranteed_shop_items",[])), _v495=0; _v495<_v494.length; _v495++) {
var _v496=_v494[_v495]; var $iid = _v496[0]; var $count = _v496[1];
put($reserved,$iid,plus(method($reserved,"get",$iid,0),$count));
}
for (var _v499=iter(method($reserved,"items")), _v500=0; _v500<_v499.length; _v500++) {
var _v501=_v499[_v500]; var $iid = _v501[0]; var $count = _v501[1];
var $missing = ($count - at($stock,$iid));
for (var _v497=iter(($range)(($min)($need,$missing))), _v498=0; _v498<_v497.length; _v498++) {
var $_ = _v497[_v498];
if(truth((!truth(($self._can_add_item)($iid,at($stock,$iid)))))){
break;
}
method(($self).shop,"append",($self._item_offer)($iid));
put($stock,$iid,plus(at($stock,$iid),1));
var $need = ($need - 1);
}
}
var $weapons_have = ($sum)((function(){var out=[];for (var _v502=iter(($self).shop), _v503=0; _v503<_v502.length; _v503++) {
var $s = _v502[_v503];
if(truth((equal(at($s,"kind"),"w")))){out.push(1);}
} return out;}()));
for (var _v504=iter(($range)($need)), _v505=0; _v505<_v504.length; _v505++) {
var $_ = _v504[_v505];
var $slot = null;
var $want_weapon = false;
if(truth((compare($wave,2) <= 0))){
var $want_weapon = (compare($weapons_have,$guaranteed) < 0);
} else {
if(truth((compare($wave,5) <= 0))){
var $want_weapon = (compare($weapons_have,$guaranteed) < 0);
} else {
var $want_weapon = (function(v){return truth(v)?v:(compare((($self).rng.random)(),0.35) <= 0);})((compare($weapons_have,$guaranteed) < 0));
}
}
if(truth((function(v){return truth(v)?(compare(($self.combinecandidates)(),0) <= 0):v;})((compare(($self.weapon_slots_free)(),0) <= 0)))){
var $want_weapon = false;
}
if(truth($want_weapon)){
var $slot = ($self._roll_weapon_slot)();
if(truth($slot)){
var $weapons_have = plus($weapons_have,1);
}
}
if(truth(($slot === null))){
var $slot = ($self._roll_item_slot)($stock);
}
if(truth($slot)){
method(($self).shop,"append",$slot);
if(truth((equal(at($slot,"kind"),"i")))){
put($stock,at($slot,"id"),plus(at($stock,at($slot,"id")),1));
}
} else {
break;
}
}
return null;
};
$Game.prototype._replace_excess_offers=function(){
var $self=this;
var $stock = ($Counter)();
var $excess = [];
for (var _v506=iter(($sorted)(($range)(($len)(($self).shop)),{"key":function($i){

return (!truth(method(at(($self).shop,$i),"get","locked")));
return null;
}})), _v507=0; _v507<_v506.length; _v507++) {
var $idx = _v506[_v507];
var $slot = at(($self).shop,$idx);
if(truth((function(v){return truth(v)?v:method($slot,"get","sold");})((!equal(at($slot,"kind"),"i"))))){
continue;
}
var $iid = at($slot,"id");
if(truth(($self._can_add_item)($iid,at($stock,$iid)))){
put($stock,$iid,plus(at($stock,$iid),1));
} else {
method($excess,"append",$idx);
}
}
for (var _v508=iter($excess), _v509=0; _v509<_v508.length; _v509++) {
var $idx = _v508[_v509];
var $slot = (function(v){return truth(v)?v:($self._roll_weapon_slot)();})(($self._roll_item_slot)($stock));
put(($self).shop,$idx,$slot);
if(truth((function(v){return truth(v)?(equal(at($slot,"kind"),"i")):v;})($slot))){
put($stock,at($slot,"id"),plus(at($stock,at($slot,"id")),1));
}
}
if(truth($excess)){
$self.shop = (function(){var out=[];for (var _v510=iter(($self).shop), _v511=0; _v511<_v510.length; _v511++) {
var $slot = _v510[_v511];
if(truth(($slot !== null))){out.push($slot);}
} return out;}());
}
return $stock;
return null;
};
$Game.prototype.combinecandidates=function(){
var $self=this;
var $n = 0;
for (var _v512=iter(($self).weapons), _v513=0; _v513<_v512.length; _v513++) {
var $w = _v512[_v513];
if(truth((function(v){return truth(v)?($self._weapon_allowed)(($w).wid,plus(($w).lvl,1),true):v;})(($w.can_upgrade)()))){
var $n = plus($n,1);
}
}
return $n;
return null;
};
$Game.prototype._roll_weapon_slot=function(){
var $self=this;
var $tier = ($max)(($int)(($self.stat)("min_weapon_tier")),($self._tier_roll)(($max)(1,($self).wave)));
var $pool = [];
for (var _v514=iter(method(($T).WEAPONS,"items")), _v515=0; _v515<_v514.length; _v515++) {
var _v516=_v514[_v515]; var $wid = _v516[0]; var $w = _v516[1];
var $rec = method(at($w,2),"get",plus($tier,1));
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:($self.combine_candidate)($wid,plus($tier,1));})((function(v){return truth(v)?($self._weapon_allowed)($wid,plus($tier,1)):v;})((compare(($self.weapon_slots_free)(),0) > 0))):v;})($rec))){
method($pool,"append",[$wid,plus($tier,1)]);
}
}
if(truth((!truth($pool)))){
return null;
}
var $owned = ($set)((function(){var out=[];for (var _v517=iter(($self).weapons), _v518=0; _v518<_v517.length; _v518++) {
var $w = _v517[_v518];
out.push(($w).wid);
} return out;}()));
var $n = ($min)(($len)($owned),6);
var $chance_same_set = plus(plus(0.35,($max)(0.0,times((6 - ($self).wave),0.04))),times($n,0.01));
var $chance_same = plus(plus(0.23,($max)(0.0,times((6 - ($self).wave),0.014))),times($n,0.02));
var $rand = (($self).rng.random)();
var $filtered = $pool;
if(truth((compare($rand,$chance_same) < 0))){
var $f = (function(){var out=[];for (var _v519=iter($pool), _v520=0; _v520<_v519.length; _v520++) {
var $p = _v519[_v520];
if(truth((contains($owned,at($p,0))))){out.push($p);}
} return out;}());
if(truth($f)){
var $filtered = $f;
}
} else {
if(truth((compare($rand,$chance_same_set) < 0))){

} else {
var $f = (function(){var out=[];for (var _v521=iter($pool), _v522=0; _v522<_v521.length; _v522++) {
var $p = _v521[_v522];
if(truth((!contains($owned,at($p,0))))){out.push($p);}
} return out;}());
if(truth($f)){
var $filtered = $f;
}
}
}
var _v523=(($self).rng.choice)($filtered); var $wid = _v523[0]; var $lvl = _v523[1];
var $rec = at(at(at(($T).WEAPONS,$wid),2),$lvl);
return mapping([["kind","w"],["id",$wid],["lvl",$lvl],["price",($self._price)(method($rec,"get","cost",10),($max)(1,($self).wave),true)],["locked",false]]);
return null;
};
$Game.prototype._roll_item_slot=(function(_d0){return function($stock){
var $self=this;
if ($stock === undefined) $stock = _d0;
var $tier = ($min)(3,plus(($self._tier_roll)(($max)(1,($self).wave)),($self).reroll_tier_bonus));
var $offered = (truth(($stock !== null))?$stock:mapping([]));
var $banned = ($set)(($self).banned_items);
for (var _v524=iter(method(($self).role,"get","banned_groups",[])), _v525=0; _v525<_v524.length; _v525++) {
var $group = _v524[_v525];
method($banned,"update",method(($roles).BANNED_GROUPS,"get",$group,[]));
}
var $wanted = ($self).wanted_tags;
var $pool = [];
for (var _v526=iter(method(($T).ITEMS,"items")), _v527=0; _v527<_v526.length; _v527++) {
var _v528=_v526[_v527]; var $iid = _v528[0]; var $it = _v528[1];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(!truth(($self._item_in_pool)($iid)));})((contains($banned,$iid)));})((!equal(at($it,1),$tier))))){
continue;
}
if(truth((!truth(($self._can_add_item)($iid,method($offered,"get",$iid,0)))))){
continue;
}
method($pool,"append",$iid);
}
if(truth((!truth($pool)))){
for (var _v529=iter(method(($T).ITEMS,"items")), _v530=0; _v530<_v529.length; _v530++) {
var _v531=_v529[_v530]; var $iid = _v531[0]; var $it = _v531[1];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?($self._can_add_item)($iid,method($offered,"get",$iid,0)):v;})(($self._item_in_pool)($iid)):v;})((!contains($banned,$iid))):v;})((equal(at($it,1),0))))){
method($pool,"append",$iid);
}
}
}
if(truth((!truth($pool)))){
return null;
}
if(truth((function(v){return truth(v)?(compare((($self).rng.random)(),0.05) <= 0):v;})($wanted))){
var $f = (function(){var out=[];for (var _v532=iter($pool), _v533=0; _v533<_v532.length; _v533++) {
var $i = _v532[_v533];
if(truth(intersect(($set)(at(at(($T).ITEMS,$i),3)),$wanted))){out.push($i);}
} return out;}());
if(truth($f)){
var $pool = $f;
}
}
return ($self._item_offer)((($self).rng.choice)($pool));
return null;
};})(null);
$Game.prototype._item_in_pool=function($iid){
var $self=this;
var _v534=slicePy(at(($T).ITEM_ACCESS,$iid),null,4,null); var $loot = _v534[0]; var $danger = _v534[1]; var $required = _v534[2]; var $route = _v534[3];
return (function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?(!truth($required)):v;})((!truth($route))):v;})((compare(($self).difficulty,$danger) >= 0)):v;})($loot);
return null;
};
$Game.prototype._item_offer=function($iid){
var $self=this;
var $price = ($self._price)(at(at(($T).ITEMS,$iid),2),($max)(1,($self).wave));
for (var _v535=iter(method(($self).role,"get","specific_items_price",[])), _v536=0; _v536<_v535.length; _v536++) {
var _v537=_v535[_v536]; var $target = _v537[0]; var $discount = _v537[1];
if(truth((equal($iid,$target)))){
var $price = ($self._price)(at(at(($T).ITEMS,$iid),2),($max)(1,($self).wave),undefined,$discount);
}
}
return mapping([["kind","i"],["id",$iid],["price",$price],["locked",false]]);
return null;
};
$Game.prototype.buy_shop=function($idx){
var $self=this;
if(truth((function(v){return truth(v)?v:(compare($idx,($len)(($self).shop)) >= 0);})((compare($idx,0) < 0)))){
return false;
}
var $s = at(($self).shop,$idx);
if(truth((function(v){return truth(v)?v:method($s,"get","locked");})(method($s,"get","sold")))){
return false;
}
var $price = at($s,"price");
if(truth((!truth(($self.can_afford)($price))))){
($self.say)((truth(($self.stat)("hp_shop"))?"\u6700\u5927\u751f\u547d\u503c\u4e0d\u8db3":"\u6750\u6599\u4e0d\u8db3"));
return false;
}
if(truth((equal(at($s,"kind"),"w")))){
var _v538=[at($s,"id"),at($s,"lvl")]; var $wid = _v538[0]; var $lvl = _v538[1];
if(truth((function(v){return truth(v)?($self._weapon_allowed)($wid,$lvl):v;})((compare(($self.weapon_slots_free)(),0) > 0)))){
if(truth((($self._add_weapon)($wid,$lvl) === null))){
return false;
}
} else {
if(truth((!truth(($self.combine_weapons)($wid,$lvl))))){
($self.say)("\u6b66\u5668\u69fd\u5df2\u6ee1");
return false;
}
}
($self._pay_for_offer)($price);
put($s,"sold",true);
($self.say)(modulo("\u8d2d\u4e70 %s",at(at(($T).WEAPONS,$wid),0)));
} else {
if(truth((!truth(($self._add_item)(at($s,"id")))))){
($self.say)("\u8be5\u9053\u5177\u5df2\u8fbe\u6301\u6709\u4e0a\u9650");
return false;
}
($equipment.on_buy)($self,at($s,"id"));
($self._pay_for_offer)($price);
put($s,"sold",true);
($self._replace_excess_offers)();
($self.say)(modulo("\u8d2d\u4e70 %s",at(at(($T).ITEMS,at($s,"id")),0)));
}
return true;
return null;
};
$Game.prototype.toggle_lock=function($idx){
var $self=this;
if(truth((function(v){return truth(v)?v:(compare($idx,($len)(($self).shop)) >= 0);})((compare($idx,0) < 0)))){
return null;
}
var $s = at(($self).shop,$idx);
if(truth(method($s,"get","sold"))){
return null;
}
put($s,"locked",(!truth(method($s,"get","locked"))));
return null;
};
$Game.prototype.reroll_price=function(){
var $self=this;
if(truth((compare(($self).free_rerolls_used,($int)(($self.stat)("free_rerolls"))) < 0))){
return 0;
}
var $wave = ($max)(1,($self).wave);
var $delta = ($int)(($max)(1.0,times(0.4,$wave)));
var $normal = plus(plus(($int)(times($wave,0.75)),$delta),times($delta,($self).reroll_count));
var $factor = ($max)(0.1,plus(1.0,(($self.stat)("reroll_price") / 100.0)));
return ($int)(($math.ceil)(times($normal,$factor)));
return null;
};
$Game.prototype.reroll=function(){
var $self=this;
(($self).challenges.peak)("wallet",($self).gold);
var $price = ($self.reroll_price)();
if(truth((compare(($self).gold,$price) < 0))){
($self.say)("\u6750\u6599\u4e0d\u8db3");
return null;
}
$self.gold = (($self).gold - $price);
for (var _v539=iter(method(($self).equipment_events,"get","gain_stats_on_reroll",[])), _v540=0; _v540<_v539.length; _v540++) {
var _v541=_v539[_v540]; var $key = _v541[0]; var $amount = _v541[1]; var $rule = _v541[2];
if(truth((compare(times((($self).rng.random)(),100),at($rule,"value2")) < 0))){
(($self).stats.bump)($key,$amount);
}
}
$self.hp = ($min)(($self).hp,attr($self,"max_hp"));
if(truth($price)){
$self.reroll_count = plus(($self).reroll_count,1);
} else {
$self.free_rerolls_used = plus(($self).free_rerolls_used,1);
}
$self.shop = (function(){var out=[];for (var _v542=iter(($self).shop), _v543=0; _v543<_v542.length; _v543++) {
var $s = _v542[_v543];
if(truth(method($s,"get","locked"))){out.push($s);}
} return out;}());
$self.reroll_tier_bonus = ($min)(3,method(($self).taken_items,"get","item_goldfish",0));
for (var _v544=iter(($range)(method(($self).taken_items,"get","item_goldfish",0))), _v545=0; _v545<_v544.length; _v545++) {
var $_ = _v544[_v545];
($equipment.change_item)($self,"item_goldfish","item_goldfish_used");
}
($self._fill_shop)();
$self.reroll_tier_bonus = 0;
return null;
};
$Game.prototype.weapon_sale_price=function($w){
var $self=this;
var $value = ($w.cost)();
var $price = ($self._price)($value,($max)(1,($self).wave),true);
var $rec = ($max)(1,($int)(times($price,($max)(0.01,($min)(1.0,plus(0.25,(($self.stat)("recycling_gains") / 100.0)))))));
if(truth((equal($value,1)))){
var $rec = 1;
}
return ($min)($price,$rec);
return null;
};
$Game.prototype.sell_weapon=function($idx){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:($self.stat)("lock_current_weapons");})((compare($idx,($len)(($self).weapons)) >= 0));})((compare($idx,0) < 0)))){
return null;
}
var $w = at(($self).weapons,$idx);
$self.gold = plus(($self).gold,($self.weapon_sale_price)($w));
($self._weapon_bonuses)($w,-1);
method(($self).weapons,"pop",$idx);
($self._update_loadout)();
($self.say)(modulo("\u51fa\u552e %s",($w).name));
return null;
};
$Game.prototype.leave_shop=function(){
var $self=this;
($self.next_wave)();
return null;
};
$Game.prototype.finish=function($win){
var $self=this;
method(($self).sound_events,"add",(truth($win)?"victory":"defeat"));
$self.state = "over";
$self.reason = (truth($win)?"\u901a\u5173\uff01":"\u4f60\u5012\u4e0b\u4e86");
$self.win = $win;
if(truth((function(v){return truth(v)?(compare(($self).cleared_wave,($self).total_waves) >= 0):v;})($win))){
(($self).challenges.peak)("victory",plus(($self).difficulty,1));
} else {
if(truth((compare(($self).hp,0) <= 0))){
(($self).challenges.peak)("death",1);
}
}
return null;
};
$Game.prototype._update_texts=function($dt){
var $self=this;
var $keep = [];
for (var _v546=iter(($self).texts), _v547=0; _v547<_v546.length; _v547++) {
var $t = _v546[_v547];
$t.t = (($t).t - $dt);
$t.y = (($t).y - times(28,$dt));
if(truth((compare(($t).t,0) > 0))){
method($keep,"append",$t);
}
}
$self.texts = $keep;
return null;
};
$Game.prototype.screen_of=function($x,$y,$scale,$ox,$oy){
var $self=this;
return [plus(times(($x - ($self).cam_x),$scale),$ox),plus(times(($y - ($self).cam_y),$scale),$oy)];
return null;
};
$Game.prototype.hud=function(){
var $self=this;
return mapping([["wave",($self).wave],["total",($self).total_waves],["time",($max)(0.0,($self).time_left)],["hp",($self).hp],["max_hp",attr($self,"max_hp")],["gold",($self).gold],["level",($self).level],["xp",($self).xp],["next_xp",($self).next_xp],["kills",($self).kills],["char",($self).char_name]]);
return null;
};
return {"Bullet":$Bullet,
"CHARACTER_ROSTER":$CHARACTER_ROSTER,
"CHARGE_AI":$CHARGE_AI,
"Counter":$Counter,
"DEFAULT_STATS":$DEFAULT_STATS,
"DETECTION_RANGE":$DETECTION_RANGE,
"Enemy":$Enemy,
"FloatText":$FloatText,
"Game":$Game,
"Gold":$Gold,
"MAP_H":$MAP_H,
"MAP_W":$MAP_W,
"MAX_FUSION":$MAX_FUSION,
"MAX_GOLD":$MAX_GOLD,
"MAX_WEAPON_SLOTS":$MAX_WEAPON_SLOTS,
"MIN_COOLDOWN":$MIN_COOLDOWN,
"MIN_GOLD_CHANCE":$MIN_GOLD_CHANCE,
"MIN_RANGE":$MIN_RANGE,
"MIN_SWEEP_DISTANCE":$MIN_SWEEP_DISTANCE,
"NEUTRAL":$NEUTRAL,
"PICKUP_BASE_RADIUS":$PICKUP_BASE_RADIUS,
"PLAYER_BASE_SPEED":$PLAYER_BASE_SPEED,
"PLAYER_RADIUS":$PLAYER_RADIUS,
"RANGED_AI":$RANGED_AI,
"SHOP_SLOTS":$SHOP_SLOTS,
"SPAWN_AI":$SPAWN_AI,
"SPECIAL_LABEL":$SPECIAL_LABEL,
"STATIC_AI":$STATIC_AI,
"Stats":$Stats,
"T":$T,
"TICKS":$TICKS,
"TREE_STATS":$TREE_STATS,
"UPGRADE_CHOICES":$UPGRADE_CHOICES,
"VIEW_H":$VIEW_H,
"VIEW_W":$VIEW_W,
"WAVE_COUNT":$WAVE_COUNT,
"Weapon":$Weapon,
"_follow_axis":$_follow_axis,
"_label_for":$_label_for,
"armor_coef":$armor_coef,
"attributes":$attributes,
"character_traits":$character_traits,
"deque":$deque,
"describe_effect":$describe_effect,
"describe_item":$describe_item,
"describe_special":$describe_special,
"describe_weapon":$describe_weapon,
"equipment":$equipment,
"fmt_num":$fmt_num,
"hp_regen_interval":$hp_regen_interval,
"pets":$pets,
"progression":$progression,
"roles":$roles,
"start_weapon_display":$start_weapon_display,
"starting_gear":$starting_gear,
"starting_gear_details":$starting_gear_details,
"stat_text":$stat_text,
"strikes":$strikes,
"structures":$structures,
"upgrade_text":$upgrade_text};
}());
