// Generated from upgrade_view.py by tools/compile_game.py
M["upgrade_view"]=(function(){
var $art=M["art"];
var $engine=M["engine"];
var $tables=M["tables"];
var $Element=M["shop_view"].Element;
var $TEX=M["shop_view"].TEX;
var $ICONS = mapping([["accuracy","compass_item"],["armor","copper_chestplate"],["attack_speed","sugar"],["crit_chance","spyglass"],["crit_damage","diamond_sword"],["damage","iron_sword"],["dodge","leather_boots"],["elemental_damage","blaze_rod"],["engineering","comparator"],["harvesting","seeds_wheat"],["health","apple_golden"],["health_regeneration","ghast_tear"],["lifesteal","redstone_dust"],["luck","rabbit_foot"],["melee_damage","stone_sword"],["percent_damage","netherite_sword"],["range","spectral_arrow"],["ranged_damage","bow_standby"],["speed","feather"],["weapon_slot","hopper"]]);
var $TIERS = ["\u00a77\u666e\u901a","\u00a7a\u7a00\u6709","\u00a79\u53f2\u8bd7","\u00a7d\u4f20\u8bf4"];
var $_layout=function(){

var $parts = [];
var $image=(function(_d0){return function($name,$x,$y,$w,$h,$asset,$layer,$border){
if ($border === undefined) $border = _d0;
method($parts,"append",($Element)($name,"image",[$x,$y,$w,$h],$asset,$layer,1,"",$border));
return null;
};})(0);
var $label=(function(_d0){return function($name,$x,$y,$w,$h,$scale,$align){
if ($align === undefined) $align = _d0;
method($parts,"append",($Element)($name,"label",[$x,$y,$w,$h],"",46,$scale,$align,0));
return null;
};})("left");
($image)("up_header",50,57,860,69,plus($TEX,"char_toolbar"),41,4);
($image)("up_book",68,69,44,44,($art.item_texture)("book_enchanted"),42);
($label)("up_title",126,72,390,43,2.55);
($label)("up_progress",539,80,347,28,1.45,"right");
for (var _v1=iter(($range)(($engine).UPGRADE_CHOICES)), _v2=0; _v2<_v1.length; _v2++) {
var $i = _v1[_v2];
var $x = plus(50,times($i,218));
var $s = ($str)($i);
method($parts,"append",($Element)(plus("up_hit",$s),"button",[$x,145,206,264],"char_inset",41,1,"",4));
($label)(plus("up_tier",$s),plus($x,15),160,120,22,1.24);
($label)(plus("up_key",$s),plus($x,152),160,36,22,1.24,"right");
($image)(plus("up_frame",$s),plus($x,63),189,80,80,plus($TEX,"tier0"),42,2);
($image)(plus("up_ico",$s),plus($x,74),200,58,58,($art.item_texture)("book_normal"),43);
($label)(plus("up_name",$s),plus($x,8),282,190,31,2.1,"center");
($label)(plus("up_desc",$s),plus($x,6),321,194,28,1.55,"center");
($image)(plus("up_base",$s),plus($x,12),362,182,33,plus($TEX,"char_toolbar"),42,4);
($label)(plus("up_compare",$s),plus($x,14),371,178,20,1.13,"center");
}
($label)("up_hint",50,439,860,34,1.4,"center");
return $parts;
return null;
};
var $ELEMENTS = ($_layout)();
var $content=function($game){

var $labels = mapping([["up_title","\u9009\u62e9\u5f3a\u5316"],["up_progress",modulo("\u7b2c %d \u6ce2   \u00a7a\u5269\u4f59 %d \u6b21\u5f3a\u5316",[($game).wave,($game).pending_levels])],["up_hint",modulo("\u00a77\u70b9\u51fb\u5361\u7247\u6216\u6309\u6570\u5b57\u952e 1\u2013%d \u9009\u62e9",($len)(($game).choices))]]);
var $sprites = mapping([]);
var $hidden = ($set)();
for (var _v12=iter(($range)(($engine).UPGRADE_CHOICES)), _v13=0; _v13<_v12.length; _v13++) {
var $i = _v12[_v13];
var $s = ($str)($i);
if(truth((compare($i,($len)(($game).choices)) >= 0))){
method($hidden,"update",(function(){var out=[];for (var _v3=iter($ELEMENTS), _v4=0; _v4<_v3.length; _v4++) {
var $p = _v3[_v4];
if(truth(method(($p).name,"endswith",$s))){out.push(($p).name);}
} return out;}()));
continue;
}
var _v5=at(($game).choices,$i); var $uid = _v5[0]; var $lvl = _v5[1];
var _v6=at(($tables).UPGRADES,$uid); var $name = _v6[0]; var $levels = _v6[1];
var $effects = at(at($levels,$lvl),1);
var $tier = ($max)(0,($min)((($len)($TIERS) - 1),($lvl - 1)));
put($labels,plus("up_tier",$s),at($TIERS,$tier));
put($labels,plus("up_key",$s),modulo("\u00a77[%d]",plus($i,1)));
put($labels,plus("up_name",$s),$name);
put($sprites,plus("up_frame",$s),plus($TEX,modulo("tier%d",$tier)));
put($sprites,plus("up_ico",$s),($art.item_texture)(method($ICONS,"get",slicePy($uid,8,null,null),"book_normal")));
var _v7=[[],[]]; var $gains = _v7[0]; var $comparisons = _v7[1];
for (var _v9=iter($effects), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $key = _v11[0]; var $amount = _v11[1];
var _v8=($engine.stat_text)($key); var $title = _v8[0]; var $kind = _v8[1];
var $unit = (truth((equal($kind,"pct")))?"\uff05":"");
var $current = ($game.stat)($key);
var $updated = ($game.stat)($key,$amount);
var $delta = ($updated - $current);
method($gains,"append",modulo("%s%s%s %s",[(truth((compare($delta,0) >= 0))?"+":""),($engine.fmt_num)($delta),$unit,$title]));
method($comparisons,"append",modulo("%s%s  \u2192  %s%s",[($engine.fmt_num)($current),$unit,($engine.fmt_num)($updated),$unit]));
}
put($labels,plus("up_desc",$s),plus("\u00a7a",method(" / ","join",$gains)));
put($labels,plus("up_compare",$s),plus("\u00a77\u5c5e\u6027  \u00a7f",method(" / ","join",$comparisons)));
}
return [$labels,$sprites,$hidden];
return null;
};
return {"ELEMENTS":$ELEMENTS,
"Element":$Element,
"ICONS":$ICONS,
"TEX":$TEX,
"TIERS":$TIERS,
"_layout":$_layout,
"art":$art,
"content":$content,
"engine":$engine,
"tables":$tables};
}());
