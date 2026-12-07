// Generated from catalog.py by tools/compile_game.py
M["catalog"]=(function(){
var $art=M["art"];
var $engine=M["engine"];
var $tables=M["tables"];
var $CATEGORIES = ["\u9053\u5177","\u6b66\u5668","\u602a\u7269"];
var $TABLES = [($tables).ITEMS,($tables).WEAPONS,($tables).ENEMIES];
var $SORT_LABELS = [["\u7a00\u6709\u5ea6","\u4ef7\u683c"],["\u6700\u4f4e\u7b49\u7ea7","\u4ef7\u683c"],["\u7c7b\u578b","\u751f\u547d"]];
var $ALT_FORMS = ($frozenset)((function(){var out=[];for (var _v3=iter(method(($tables).ITEM_FORMS,"values")), _v4=0; _v4<_v3.length; _v4++) {
var $forms = _v3[_v4];
for (var _v1=iter(slicePy($forms,1,null,null)), _v2=0; _v2<_v1.length; _v2++) {
var $form = _v1[_v2];
out.push($form);
}
} return out;}()));
var $Detail=pyClass($object);
$Detail.prototype.__init__=function($name,$icon,$meta,$price,$info){
var $self=this;
$self.name = $name;
$self.icon = $icon;
$self.meta = $meta;
$self.price = $price;
$self.info = $info;
return null;
};
var $_intrinsic=function($record,$category,$sort){

if(truth((equal($category,0)))){
return (truth($sort)?at($record,2):at($record,1));
}
if(truth((equal($category,1)))){
var $level = ($min)(at($record,2));
return (truth($sort)?method(at(at($record,2),$level),"get","cost",0):$level);
}
return (truth($sort)?at($record,1):plus(($int)(($bool)(at($record,13))),times(2,($int)(($bool)(at($record,14))))));
return null;
};
var $ordered_ids=(function(_d0){return function($category,$sort){
if ($sort === undefined) $sort = _d0;
var $table = at($TABLES,$category);
var $entries = (function(){var out=[];for (var _v5=iter($table), _v6=0; _v6<_v5.length; _v6++) {
var $entry = _v5[_v6];
if(truth((function(v){return truth(v)?v:(!contains($ALT_FORMS,$entry));})((!equal($category,0))))){out.push($entry);}
} return out;}());
return ($sorted)($entries,{"key":function($entry){

return [($_intrinsic)(at($table,$entry),$category,$sort),at(at($table,$entry),0),$entry];
return null;
}});
return null;
};})(0);
var $levels=function($category,$entry){

if(truth((equal($category,0)))){
return method(($tables).ITEM_FORMS,"get",$entry,[]);
}
return (truth((equal($category,1)))?($sorted)(at(at(($tables).WEAPONS,$entry),2)):[]);
return null;
};
var $icon=function($category,$entry){

if(truth((equal($category,0)))){
return ($art.survivor_item_texture)($entry);
}
if(truth((equal($category,1)))){
return ($art.weapon_texture)($entry);
}
return ($art.mob_texture)($entry);
return null;
};
var $detail=(function(_d0){return function($category,$entry,$tier){
if ($tier === undefined) $tier = _d0;
var $entry_icon = ($icon)($category,$entry);
if(truth((equal($category,0)))){
var $form = (truth((contains(method(($tables).ITEM_FORMS,"get",$entry,[]),$tier)))?$tier:$entry);
var _v7=at(($tables).ITEMS,$form); var $name = _v7[0]; var $rarity = _v7[1]; var $cost = _v7[2]; var $_ = _v7[3]; var $stats = _v7[4]; var $_ = _v7[5]; var $limit = _v7[6]; var $_ = _v7[7]; var $_ = _v7[8];
var _v8=at(($tables).ITEM_ACCESS,$form); var $loot = _v8[0]; var $_ = _v8[1]; var $_ = _v8[2]; var $_ = _v8[3]; var $_ = _v8[4]; var $pack = _v8[5];
var $lines = [];
for (var _v12=iter(at(($tables).ITEM_INFO,$form)), _v13=0; _v13<_v12.length; _v13++) {
var $line = _v12[_v13];
var $color = "\u00a7f";
for (var _v9=iter($stats), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $key = _v11[0]; var $amount = _v11[1];
if(truth((function(v){return truth(v)?method($line,"startswith",["+","-"]):v;})((contains($line,at(at(($tables).STAT_TEXT,$key),0)))))){
var $positive = (truth((contains((($engine).attributes).LOWER_IS_BETTER,$key)))?(compare($amount,0) < 0):(compare($amount,0) > 0));
var $color = (truth($positive)?"\u00a7a":"\u00a7c");
break;
}
}
method($lines,"append",plus($color,$line));
}
if(truth((compare($limit,0) > 0))){
method($lines,"append",modulo("\u00a7f\u6bcf\u5c40\u6700\u591a %d \u4ef6",$limit));
}
var $meta = method("  \u00b7  ","join",[at(["\u666e\u901a","\u7a00\u6709","\u53f2\u8bd7","\u4f20\u8bf4"],$rarity),$pack]);
var $price = (truth($loot)?modulo("\u57fa\u7840\u4ef7\u683c  %d \u6750\u6599",$cost):"\u4e0d\u4f1a\u5728\u5546\u5e97\u76f4\u63a5\u51fa\u552e");
return ($Detail)($name,($icon)(0,$form),$meta,$price,method("\n","join",$lines));
}
if(truth((equal($category,1)))){
var _v14=($engine.start_weapon_display)($entry,$tier); var $name = _v14[0]; var $_ = _v14[1]; var $meta = _v14[2]; var $stats = _v14[3]; var $extra = _v14[4];
var $names = ["\u4f24\u5bb3","\u66b4\u51fb","\u653b\u51fb\u95f4\u9694","\u51fb\u9000","\u5c04\u7a0b"];
var $lines = (function(){var out=[];for (var _v15=iter(($zip)($names,method($stats,"splitlines"))), _v16=0; _v16<_v15.length; _v16++) {
var _v17=_v15[_v16]; var $label = _v17[0]; var $value = _v17[1];
out.push(modulo("%s  %s",[$label,$value]));
} return out;}());
if(truth($extra)){
method($lines,"extend",method($extra,"splitlines"));
}
var $record = at(at(($tables).WEAPONS,$entry),2);
var $cost = method(at($record,(truth(($tier === null))?($min)($record):$tier)),"get","cost",0);
return ($Detail)($name,$entry_icon,$meta,modulo("\u57fa\u7840\u4ef7\u683c  %d \u6750\u6599",$cost),method("\n","join",$lines));
}
var $data = at(($tables).ENEMIES,$entry);
var $meta = (truth(at($data,14))?"\u9996\u9886\u602a\u7269":(truth(at($data,13))?"\u7cbe\u82f1\u602a\u7269":"\u666e\u901a\u602a\u7269"));
var $lines = [modulo("\u57fa\u7840\u751f\u547d  %s",($engine.fmt_num)(at($data,1))),modulo("\u57fa\u7840\u4f24\u5bb3  %s",($engine.fmt_num)(at($data,5))),modulo("\u57fa\u7840\u79fb\u901f  %s",($engine.fmt_num)(at($data,3))),modulo("\u57fa\u7840\u62a4\u7532  %s",($engine.fmt_num)(at($data,9)))];
if(truth((function(v){return truth(v)?v:at($data,6);})(at($data,2)))){
method($lines,"extend",["\u968f\u6ce2\u6b21\u589e\u957f",modulo("\u751f\u547d  +%s / \u6ce2",($engine.fmt_num)(at($data,2))),modulo("\u4f24\u5bb3  +%s / \u6ce2",($engine.fmt_num)(at($data,6)))]);
}
return ($Detail)(at($data,0),$entry_icon,$meta,"",method("\n","join",$lines));
return null;
};})(null);
return {"ALT_FORMS":$ALT_FORMS,
"CATEGORIES":$CATEGORIES,
"Detail":$Detail,
"SORT_LABELS":$SORT_LABELS,
"TABLES":$TABLES,
"_intrinsic":$_intrinsic,
"art":$art,
"detail":$detail,
"engine":$engine,
"icon":$icon,
"levels":$levels,
"ordered_ids":$ordered_ids,
"tables":$tables};
}());
