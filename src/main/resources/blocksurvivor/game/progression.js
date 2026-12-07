// Generated from progression.py by tools/compile_game.py
M["progression"]=(function(){
var $tables=M["tables"];
var $KEY = "survivor_character_progress_v1";
var $STARTERS = ($frozenset)((function(){var out=[];for (var _v1=iter(["well_rounded","brawler","crazy","ranger","mage"]), _v2=0; _v2<_v1.length; _v2++) {
var $name = _v1[_v2];
out.push(plus("character_",$name));
} return out;}()));
var $RULES = mapping([]);
var $rule=function($role,$metric,$target,$description){

put($RULES,plus("character_",$role),[$metric,$target,$description]);
return null;
};
for (var _v3=iter([["old",300],["mutant",2000],["loud",5000],["wildling",10000],["gladiator",20000]]), _v4=0; _v4<_v3.length; _v4++) {
var _v5=_v3[_v4]; var $role = _v5[0]; var $count = _v5[1];
($rule)($role,"kills",$count,modulo("\u7d2f\u8ba1\u51fb\u8d25 %d \u4e2a\u654c\u4eba",$count));
}
for (var _v6=iter([["lucky",300],["generalist",2000],["multitasker",5000],["pacifist",10000],["saver",20000]]), _v7=0; _v7<_v6.length; _v7++) {
var _v8=_v6[_v7]; var $role = _v8[0]; var $count = _v8[1];
($rule)($role,"materials",$count,modulo("\u7d2f\u8ba1\u6536\u96c6 %d \u4e2a\u6750\u6599",$count));
}
for (var _v9=iter(($enumerate)(["one_arm","bull","soldier","masochist","knight","demon","wounded"])), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $danger = _v11[0]; var $role = _v11[1];
($rule)($role,"victory",plus($danger,1),modulo("\u5728\u5371\u9669 %d \u6216\u66f4\u9ad8\u96be\u5ea6\u901a\u5173\u7b2c 20 \u6ce2",$danger));
}
($rule)("chunky","death",1,"\u9996\u6b21\u5728\u6218\u6597\u4e2d\u9635\u4ea1");
($rule)("sick","negative_regen",5,"\u751f\u547d\u518d\u751f\u964d\u81f3 -5 \u6216\u66f4\u4f4e");
($rule)("farmer","harvesting",200,"\u6536\u83b7\u8fbe\u5230 200");
($rule)("ghost","dodge",60,"\u95ea\u907f\u8fbe\u5230 60%");
($rule)("speedy","speed",50,"\u901f\u5ea6\u52a0\u6210\u8fbe\u5230 50%");
($rule)("entrepreneur","wallet",3000,"\u540c\u65f6\u6301\u6709 3000 \u4e2a\u6750\u6599");
($rule)("engineer","turrets",5,"\u5728\u573a\u5730\u4e0a\u540c\u65f6\u90e8\u7f72 5 \u5ea7\u70ae\u53f0");
($rule)("explorer","trees",50,"\u7d2f\u8ba1\u6253\u7834 50 \u68f5\u6811");
($rule)("doctor","wave_heal",200,"\u5728\u540c\u4e00\u6ce2\u6218\u6597\u4e2d\u5b9e\u9645\u6062\u590d 200 \u70b9\u751f\u547d");
($rule)("artificer","blast",15,"\u7528\u540c\u4e00\u6b21\u7206\u70b8\u51fb\u8d25 15 \u4e2a\u654c\u4eba");
($rule)("streamer","negative_speed",20,"\u901f\u5ea6\u52a0\u6210\u964d\u81f3 -20% \u6216\u66f4\u4f4e");
($rule)("glutton","consumables",20,"\u5355\u5c40\u62fe\u53d6 20 \u4e2a\u6d88\u8017\u54c1");
($rule)("jack","fast_boss",1,"\u5728\u7cbe\u82f1\u6216\u9996\u9886\u51fa\u73b0\u540e\u7684 15 \u79d2\u5185\u51fb\u8d25\u5b83");
($rule)("lich","hp",100,"\u6700\u5927\u751f\u547d\u503c\u8fbe\u5230 100");
($rule)("apprentice","level",20,"\u5355\u5c40\u8fbe\u5230 20 \u7ea7");
($rule)("fisherman","bait",2,"\u5355\u5c40\u83b7\u5f97 2 \u4e2a\u8bf1\u9975");
($rule)("golem","one_hp",1,"\u4ee5 1 \u70b9\u751f\u547d\u5b8c\u6210\u4e00\u6ce2");
($rule)("king","legendary",3,"\u540c\u65f6\u88c5\u5907 3 \u628a IV \u7ea7\u6b66\u5668");
($rule)("renegade","common",10,"\u540c\u65f6\u6301\u6709 10 \u79cd\u4e0d\u540c\u7684 I \u7ea7\u9053\u5177");
($rule)("baby","early_level",10,"\u7b2c 6 \u6ce2\u5f00\u59cb\u524d\u8fbe\u5230 10 \u7ea7");
($rule)("vagabond","different",6,"\u540c\u65f6\u88c5\u5907 6 \u79cd\u4e0d\u540c\u7684\u6b66\u5668");
($rule)("technomage","element_structures",3,"\u5143\u7d20\u4f24\u5bb3\u8fbe\u5230 10\uff0c\u540c\u65f6\u62e5\u6709 3 \u4e2a\u6784\u7b51\u7269");
($rule)("vampire","lifesteal",40,"\u751f\u547d\u7a83\u53d6\u8fbe\u5230 40%");
var $LIFETIME = ["kills","materials","trees"];
var $RunProgress=pyClass($object);
$RunProgress.prototype.__init__=function(){
var $self=this;
var _v12=0; $self.materials = _v12; $self.trees = _v12; $self.consumables = _v12;
$self.healed = 0.0;
$self.best = mapping([]);
$self.accounted = mapping([]);
return null;
};
$RunProgress.prototype.peak=function($key,$value){
var $self=this;
if(truth((compare($value,method(($self).best,"get",$key,0)) > 0))){
put(($self).best,$key,$value);
}
return null;
};
$RunProgress.prototype.sample=function($game){
var $self=this;
if(truth((!truth(($game).wave)))){
return null;
}
var $speed = ($game.stat)("stat_speed");
($self.peak)("speed",$speed);
($self.peak)("negative_speed",(-$speed));
($self.peak)("negative_regen",(-($game.stat)("stat_hp_regeneration")));
for (var _v13=iter([["harvesting","stat_harvesting"],["dodge","stat_dodge"],["lifesteal","stat_lifesteal"]]), _v14=0; _v14<_v13.length; _v14++) {
var _v15=_v13[_v14]; var $metric = _v15[0]; var $stat = _v15[1];
($self.peak)($metric,($game.stat)($stat));
}
($self.peak)("hp",attr($game,"max_hp"));
($self.peak)("level",($game).level);
if(truth((compare(($game).wave,6) < 0))){
($self.peak)("early_level",($game).level);
}
($self.peak)("wallet",($game).gold);
($self.peak)("bait",method(($game).taken_items,"get","item_bait",0));
($self.peak)("consumables",($self).consumables);
($self.peak)("different",($len)(($set)((function(){var out=[];for (var _v16=iter(($game).weapons), _v17=0; _v17<_v16.length; _v17++) {
var $w = _v16[_v17];
out.push(($w).wid);
} return out;}()))));
($self.peak)("legendary",($sum)((function(){var out=[];for (var _v18=iter(($game).weapons), _v19=0; _v19<_v18.length; _v19++) {
var $w = _v18[_v19];
out.push((equal(($w).lvl,4)));
} return out;}())));
($self.peak)("common",($sum)((function(){var out=[];for (var _v20=iter(($game).taken_items), _v21=0; _v21<_v20.length; _v21++) {
var $iid = _v20[_v21];
out.push((equal(at(at(($tables).ITEMS,$iid),1),0)));
} return out;}())));
($self.peak)("turrets",($sum)((function(){var out=[];for (var _v22=iter(($game).turrets), _v23=0; _v23<_v22.length; _v23++) {
var $t = _v22[_v23];
out.push(method(at(($t).spec,"type"),"startswith","turret"));
} return out;}())));
if(truth((compare(($game.stat)("stat_elemental_damage"),10) >= 0))){
($self.peak)("element_structures",($game).structure_count);
}
return null;
};
var $Profile=pyClass($object);
$Profile.prototype.__init__=function(){
var $self=this;
$self.values = mapping([]);
var _v24=false; $self.loaded = _v24; $self.dirty = _v24;
return null;
};
$Profile.prototype.load=function($config){
var $self=this;
if(truth((!truth(($self).loaded)))){
var $saved = (function(v){return truth(v)?v:mapping([]);})(($config.GetConfigData)($KEY,false));
for (var _v25=iter(method($saved,"items")), _v26=0; _v26<_v25.length; _v26++) {
var _v27=_v25[_v26]; var $key = _v27[0]; var $value = _v27[1];
if(truth((contains($LIFETIME,$key)))){
put(attr($self,"values"),$key,plus(method(attr($self,"values"),"get",$key,0),$value));
} else {
put(attr($self,"values"),$key,($max)(method(attr($self,"values"),"get",$key,0),$value));
}
}
$self.loaded = true;
}
return null;
};
$Profile.prototype.save=function($config){
var $self=this;
($self.load)($config);
if(truth(($self).dirty)){
if(truth((equal(($config.SetConfigData)($KEY,($dict)(attr($self,"values")),false),false)))){
throw ($IOError)("character progress write failed");
}
$self.dirty = false;
}
return null;
};
$Profile.prototype.unlocked=function($cid){
var $self=this;
if(truth((contains($STARTERS,$cid)))){
return true;
}
if(truth((!contains($RULES,$cid)))){
return false;
}
var _v28=at($RULES,$cid); var $metric = _v28[0]; var $target = _v28[1]; var $_ = _v28[2];
return (compare(method(attr($self,"values"),"get",$metric,0),$target) >= 0);
return null;
};
$Profile.prototype.record=function($game){
var $self=this;
if(truth((!truth(($game).wave)))){
return [];
}
var $run = ($game).challenges;
($run.sample)($game);
var $before = ($set)((function(){var out=[];for (var _v29=iter($RULES), _v30=0; _v30<_v29.length; _v30++) {
var $cid = _v29[_v30];
if(truth(($self.unlocked)($cid))){out.push($cid);}
} return out;}()));
for (var _v31=iter([["kills",($game).kills],["materials",($run).materials],["trees",($run).trees]]), _v32=0; _v32<_v31.length; _v32++) {
var _v33=_v31[_v32]; var $key = _v33[0]; var $total = _v33[1];
var $delta = ($total - method(($run).accounted,"get",$key,0));
if(truth((compare($delta,0) > 0))){
put(attr($self,"values"),$key,plus(method(attr($self,"values"),"get",$key,0),$delta));
put(($run).accounted,$key,$total);
$self.dirty = true;
}
}
for (var _v34=iter(method(($run).best,"items")), _v35=0; _v35<_v34.length; _v35++) {
var _v36=_v34[_v35]; var $key = _v36[0]; var $value = _v36[1];
if(truth((compare($value,method(attr($self,"values"),"get",$key,0)) > 0))){
put(attr($self,"values"),$key,$value);
$self.dirty = true;
}
}
return ($sorted)((function(){var out=[];for (var _v37=iter($RULES), _v38=0; _v38<_v37.length; _v38++) {
var $cid = _v37[_v38];
if(truth((function(v){return truth(v)?($self.unlocked)($cid):v;})((!contains($before,$cid))))){out.push($cid);}
} return out;}()));
return null;
};
return {"KEY":$KEY,
"LIFETIME":$LIFETIME,
"Profile":$Profile,
"RULES":$RULES,
"RunProgress":$RunProgress,
"STARTERS":$STARTERS,
"rule":$rule,
"tables":$tables};
}());
