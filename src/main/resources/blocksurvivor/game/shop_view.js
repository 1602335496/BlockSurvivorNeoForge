// Generated from shop_view.py by tools/compile_game.py
M["shop_view"]=(function(){
var $art=M["art"];
var $engine=M["engine"];
var $tables=M["tables"];
var $attributes=M["attributes"];
var $roles=M["character_rules"];
var $catalog=M["catalog"];
var $ITEM_SLOTS = 8;
var $WEAPON_SLOTS = 6;
var $TEX = "textures/survivor/";
var $Element=pyClass($object);
$Element.prototype.__init__=function($name,$kind,$rect,$asset,$layer,$scale,$align,$border){
var $self=this;
$self.name = $name;
$self.kind = $kind;
$self.rect = $rect;
$self.asset = $asset;
$self.layer = $layer;
$self.scale = $scale;
$self.align = $align;
$self.border = $border;
return null;
};
var $_layout=function(){

var $parts = [];
var $image=(function(_d0,_d1){return function($name,$rect,$asset,$layer,$border){
if ($layer === undefined) $layer = _d0;
if ($border === undefined) $border = _d1;
method($parts,"append",($Element)($name,"image",$rect,$asset,$layer,1,"",$border));
return null;
};})(41,4);
var $label=(function(_d0,_d1,_d2){return function($name,$rect,$scale,$align,$layer){
if ($scale === undefined) $scale = _d0;
if ($align === undefined) $align = _d1;
if ($layer === undefined) $layer = _d2;
var _v1=$rect; var $x = _v1[0]; var $y = _v1[1]; var $width = _v1[2]; var $height = _v1[3];
if(truth((!truth(method($name,"startswith","shop_detail"))))){
var $inset = ($max)(0.0,(($height - times(10.0,$scale)) / 2.0));
var $rect = [$x,plus($y,$inset),$width,($height - $inset)];
}
method($parts,"append",($Element)($name,"label",$rect,"",$layer,$scale,$align,0));
return null;
};})(1.15,"left",45);
var $button=(function(_d0,_d1){return function($name,$rect,$skin,$scale){
if ($skin === undefined) $skin = _d0;
if ($scale === undefined) $scale = _d1;
method($parts,"append",($Element)($name,"button",$rect,$skin,44,1,"",4));
($label)(plus($name,"_text"),$rect,$scale,"center",46);
return null;
};})("char_button",1.15);
($label)("shop_title",[16,10,290,42],2.1);
($image)("shop_coin",[376,18,25,25],($art).GOLD_ICON,43,0);
($label)("shop_mat",[408,10,125,40],1.95);
($button)("btn_reroll",[562,12,166,38]);
for (var _v2=iter(($range)(($engine).SHOP_SLOTS)), _v3=0; _v3<_v2.length; _v3++) {
var $i = _v2[_v3];
var $x = plus(12,times(180,$i));
var $key=function($prefix){

return plus($prefix,($str)($i));
return null;
};
($image)(($key)("shop_slot"),[$x,62,175,240],plus($TEX,"char_inset"));
($image)(($key)("shop_tier"),[plus($x,9),74,44,44],plus($TEX,"tier0"),42,2);
($image)(($key)("shop_ico"),[plus($x,13),78,36,36],($art).GOLD_ICON,43,0);
($label)(($key)("shop_name"),[plus($x,59),73,109,26],1.36);
($label)(($key)("shop_meta"),[plus($x,59),93,109,32],0.99);
($label)(($key)("shop_detail"),[plus($x,11),133,153,120],1.09);
($button)(($key)("shop_hit"),[plus($x,12),257,151,34],"char_selected",1.25);
($button)(($key)("shop_lock"),[plus($x,4),308,167,30],"char_toolbar",1.06);
}
($image)("shop_bag",[12,358,427,114],plus($TEX,"char_stone"));
($image)("shop_gear",[447,358,280,114],plus($TEX,"char_stone"));
($label)("shop_ilabel",[23,365,255,23],1.35);
($label)("shop_wlabel",[458,365,182,23],1.35);
($label)("shop_empty",[25,398,340,45],1.1);
($button)("shop_items_page",[346,364,82,25],undefined,1);
($button)("shop_weapons_page",[643,364,74,25],undefined,1);
for (var _v4=iter(($range)($ITEM_SLOTS)), _v5=0; _v5<_v4.length; _v5++) {
var $i = _v4[_v5];
var $x = plus(23,times($i,50));
($image)(modulo("shop_islot%d",$i),[$x,398,44,44],plus($TEX,"char_inset"));
($image)(modulo("shop_iico%d",$i),[plus($x,4),402,36,36],($art).GOLD_ICON,43,0);
}
for (var _v6=iter(($range)($WEAPON_SLOTS)), _v7=0; _v7<_v6.length; _v7++) {
var $i = _v6[_v7];
var $x = plus(458,times($i,43));
var $name = modulo("shop_whit%d",$i);
($image)(modulo("shop_wslot%d",$i),[$x,398,40,40],($art.weapon_level_frame)(1),42);
method($parts,"append",($Element)($name,"button",[$x,398,40,40],"blank",44,1,"",0));
($image)(modulo("shop_wico%d",$i),[plus($x,4),401,32,32],($art).GOLD_ICON,43,0);
($label)(modulo("shop_wlv%d",$i),[plus($x,1),424,36,12],0.92,"right");
}
($label)("shop_sell_hint",[460,442,259,21],1.0);
($label)("shop_notice",[17,478,420,35],1.22);
($button)("shop_merge",[447,478,137,35],"char_go");
($button)("shop_sell",[590,478,137,35]);
($image)("shop_sidebar",at($SIDEBARS,"shop"),plus($TEX,"shop_stats_primary"),undefined,0);
($label)("shop_stats_title",[751,18,100,31],1.55,"left");
($button)("shop_sets",[855,18,80,29],"char_button",1.14);
($button)("shop_primary",[751,54,88,29],"blank",1.22);
($button)("shop_secondary",[846,54,89,29],"blank",1.22);
method($parts,"extend",($stat_elements)("shop"));
($button)("btn_go",[739,460,208,48],"char_go",1.45);
return $parts;
return null;
};
var $SIDEBARS = mapping([["shop",[739,12,208,439]],["pause",[698,18,244,432]]]);
var $stat_rects=function($prefix,$secondary){
var _yielded=[];
var _v8=at($SIDEBARS,$prefix); var $x = _v8[0]; var $y = _v8[1]; var $w = _v8[2]; var $_ = _v8[3];
for (var _v9=iter(($range)(($len)(($attributes).SECONDARY))), _v10=0; _v10<_v9.length; _v10++) {
var $i = _v9[_v10];
var $top = plus(plus($y,82),(truth($secondary)?times(15.6,$i):plus(times(19,$i),(truth($i)?4:0))));
var $left = plus($x,(truth($secondary)?12:33));
var $right = (plus($x,$w) - 12);
_yielded.push([plus($prefix,modulo("_stat%d",$i)),[$left,$top,(($right - $left) - 37),15]]);
_yielded.push([plus($prefix,modulo("_value%d",$i)),[($right - 37),$top,37,15]]);
}
return _yielded;
};
var $stat_elements=function($prefix){

return (function(){var out=[];for (var _v11=iter(($stat_rects)($prefix,true)), _v12=0; _v12<_v11.length; _v12++) {
var _v13=_v11[_v12]; var $name = _v13[0]; var $rect = _v13[1];
out.push(($Element)($name,"label",$rect,"",46,1.15,(truth((contains($name,"_value")))?"right":"left"),0));
} return out;}());
return null;
};
var $ELEMENTS = ($_layout)();
var $page_count=function($entries,$size){

return ($max)(1,floorDiv((plus(($len)($entries),$size) - 1),$size));
return null;
};
var $content=(function(_d0,_d1,_d2,_d3,_d4,_d5){return function($g,$secondary,$item_page,$weapon_page,$notice,$selected,$group){
if ($secondary === undefined) $secondary = _d0;
if ($item_page === undefined) $item_page = _d1;
if ($weapon_page === undefined) $weapon_page = _d2;
if ($notice === undefined) $notice = _d3;
if ($selected === undefined) $selected = _d4;
if ($group === undefined) $group = _d5;
var $text = mapping([["shop_title",plus(modulo("\u5546\u5e97  \u00a77/  \u7b2c %d \u6ce2",($g).wave),(truth(($g.stat)("hp_shop"))?modulo("  \u00a7c\u751f\u547d %d",attr($g,"max_hp")):""))],["shop_mat",modulo("\u00a7a%d",($g).gold)],["btn_reroll_text",modulo("\u5237\u65b0   \u00b7   %d \u6750\u6599",($g.reroll_price)())],["btn_go_text",modulo("\u51fa\u53d1  \u00b7  \u7b2c %d \u6ce2",plus(($g).wave,1))],["shop_notice",(truth($notice)?plus("\u00a7e",$notice):"")],["shop_ilabel",modulo("\u9053\u5177  \u00a77%d",($len)(attr($g,"items")))],["shop_wlabel",modulo("\u6b66\u5668  \u00a77%d/%d",[($len)(($g).weapons),($int)(method(($g).stats,"get","weapon_slot"))])],["shop_empty","\u00a77\u5c1a\u672a\u6301\u6709\u9053\u5177"],["shop_sell_hint","\u00a77\u9009\u62e9\u6b66\u5668\u53ef\u5408\u6210\u6216\u51fa\u552e"]]);
var _v14=[mapping([]),($set)()]; var $textures = _v14[0]; var $hidden = _v14[1];
for (var _v16=iter(($enumerate)(($g).shop)), _v17=0; _v17<_v16.length; _v17++) {
var _v18=_v16[_v17]; var $i = _v18[0]; var $slot = _v18[1];
var $suffix = ($str)($i);
var $weapon = (equal(at($slot,"kind"),"w"));
var $info = ($catalog.detail)((truth($weapon)?1:0),at($slot,"id"),method($slot,"get","lvl"));
var $tier = (truth($weapon)?(at($slot,"lvl") - 1):at(at(($tables).ITEMS,at($slot,"id")),1));
put($textures,plus("shop_tier",$suffix),(truth($weapon)?($art.weapon_level_frame)(at($slot,"lvl")):plus($TEX,modulo("tier%d",($min)(3,$tier)))));
put($textures,plus("shop_ico",$suffix),attr($info,"icon"));
put($text,plus("shop_name",$suffix),($info).name);
put($text,plus("shop_meta",$suffix),plus(at(["\u00a77","\u00a7a","\u00a79","\u00a7d"],($min)(3,$tier)),($info).meta));
if(truth($weapon)){
var $meta = modulo("%s  \u00b7  %d \u7ea7",[at(method(($info).meta,"split","  \u00b7  "),0),plus($tier,1)]);
var $classes = ($weapon_classes)($g,at($slot,"id"));
put($text,plus("shop_meta",$suffix),plus($meta,(truth($classes)?plus("\n",$classes):"")));
}
put($text,plus("shop_detail",$suffix),(truth($weapon)?method(($info).info,"replace"," / ","\n          "):($info).info));
var _v15=[method($slot,"get","sold"),method($slot,"get","locked")]; var $sold = _v15[0]; var $locked = _v15[1];
var $currency = (truth(($g.stat)("hp_shop"))?"\u6700\u5927\u751f\u547d":"\u6750\u6599");
var $cost = plus((truth(($g.can_afford)(at($slot,"price")))?"\u00a7a":"\u00a7c"),modulo("%d %s",[($g.shop_cost)(at($slot,"price")),$currency]));
put($text,plus(plus("shop_hit",$suffix),"_text"),(truth($sold)?"\u00a77\u5df2\u8d2d\u4e70":(truth($locked)?"\u00a7e\u5df2\u9501\u5b9a":plus("\u8d2d\u4e70  ",$cost))));
put($text,plus(plus("shop_lock",$suffix),"_text"),(truth($locked)?"\u00a7e\u89e3\u9501":"\u9501\u5b9a"));
if(truth($sold)){
method($hidden,"update",[plus("shop_lock",$suffix),plus(plus("shop_lock",$suffix),"_text")]);
}
}
for (var _v21=iter(($range)(($len)(($g).shop),($engine).SHOP_SLOTS)), _v22=0; _v22<_v21.length; _v22++) {
var $i = _v21[_v22];
for (var _v19=iter(["shop_slot","shop_tier","shop_ico","shop_name","shop_meta","shop_detail","shop_hit","shop_lock"]), _v20=0; _v20<_v19.length; _v20++) {
var $prefix = _v19[_v20];
method($hidden,"add",plus($prefix,($str)($i)));
method($hidden,"add",plus(plus($prefix,($str)($i)),"_text"));
}
}
for (var _v25=iter([[attr($g,"items"),$item_page,$ITEM_SLOTS,"shop_items_page"],[($g).weapons,$weapon_page,$WEAPON_SLOTS,"shop_weapons_page"]]), _v26=0; _v26<_v25.length; _v26++) {
var _v27=_v25[_v26]; var $entries = _v27[0]; var $index = _v27[1]; var $size = _v27[2]; var $pager = _v27[3];
var $pages = ($page_count)($entries,$size);
var $index = ($min)($index,($pages - 1));
put($text,plus($pager,"_text"),modulo("%d/%d  >",[plus($index,1),$pages]));
if(truth((equal($pages,1)))){
method($hidden,"update",[$pager,plus($pager,"_text")]);
}
for (var _v23=iter(($range)($size)), _v24=0; _v24<_v23.length; _v24++) {
var $i = _v23[_v24];
var $position = plus(times($index,$size),$i);
if(truth((equal($pager,"shop_items_page")))){
if(truth((compare($position,($len)($entries)) < 0))){
put($textures,modulo("shop_iico%d",$i),($art.survivor_item_texture)(at(at($entries,$position),0)));
} else {
method($hidden,"update",[modulo("shop_islot%d",$i),modulo("shop_iico%d",$i)]);
}
} else {
if(truth((compare($position,($len)($entries)) < 0))){
var $w = at($entries,$position);
put($textures,modulo("shop_wslot%d",$i),($art.weapon_level_frame)(($w).lvl));
put($textures,modulo("shop_wico%d",$i),($art.weapon_texture)(($w).wid));
put($text,modulo("shop_wlv%d",$i),modulo("\u00a7e%d",($w).lvl));
if(truth(($w === $selected))){
put($text,modulo("shop_wlv%d",$i),modulo("\u00a7a\u25b6 \u00a7e%d",($w).lvl));
}
} else {
method($hidden,"update",[modulo("shop_whit%d",$i),modulo("shop_wslot%d",$i),modulo("shop_wico%d",$i),modulo("shop_wlv%d",$i)]);
}
}
}
}
if(truth(attr($g,"items"))){
method($hidden,"add","shop_empty");
}
if(truth((!contains(($g).weapons,$selected)))){
method($hidden,"update",["shop_merge","shop_merge_text","shop_sell","shop_sell_text"]);
} else {
var $classes = ($weapon_classes)($g,($selected).wid);
put($text,"shop_sell_hint",modulo("%s  \u00b7  %d \u7ea7",[($selected).name,($selected).lvl]));
if(truth($classes)){
put($text,"shop_sell_hint",plus(at($text,"shop_sell_hint"),plus("  \u00b7  ",$classes)));
}
put($text,"shop_sell_text",modulo("\u51fa\u552e  +%d \u6750\u6599",($g.weapon_sale_price)($selected)));
if(truth(($g.stat)("lock_current_weapons"))){
method($hidden,"update",["shop_merge","shop_merge_text","shop_sell","shop_sell_text"]);
put($text,"shop_sell_hint",plus(at($text,"shop_sell_hint"),"  \u00a77\u6b66\u5668\u5df2\u9501\u5b9a"));
} else {
if(truth((($g.equipped_merge_partner)($selected) !== null))){
put($text,"shop_merge_text",modulo("\u5408\u6210  \u2192  %d \u7ea7",plus(($selected).lvl,1)));
} else {
method($hidden,"add","shop_merge");
if(truth((!truth(($selected.can_upgrade)())))){
var $reason = "\u5df2\u6ee1\u7ea7";
} else {
if(truth((!truth(($g._weapon_allowed)(($selected).wid,plus(($selected).lvl,1),true))))){
var $reason = "\u89d2\u8272\u9650\u5236\u5347\u7ea7";
} else {
var $reason = "\u9700\u53e6\u4e00\u628a\u540c\u7ea7\u540c\u6b3e";
}
}
put($text,"shop_merge_text",plus("\u00a77",$reason));
}
}
}
($sidebar)($g,"shop",$secondary,$group,$text,$textures,$hidden);
return [$text,$textures,$hidden];
return null;
};})(false,0,0,"",null,null);
var $weapon_classes=function($g,$wid){

return method("  ","join",(function(){var out=[];for (var _v28=iter(($active_sets)($g,$wid)), _v29=0; _v29<_v28.length; _v29++) {
var $key = _v28[_v29];
out.push(modulo("\u00a7a%s %d",[at(($roles).CLASS_NAMES,$key),at(($g).weapon_set_counts,$key)]));
} return out;}()));
return null;
};
var $active_sets=(function(_d0){return function($g,$wid){
if ($wid === undefined) $wid = _d0;
var $keys = (truth($wid)?at(($roles).WEAPON_CLASSES,$wid):($g).weapon_set_counts);
return ($sorted)((function(){var out=[];for (var _v30=iter($keys), _v31=0; _v31<_v30.length; _v31++) {
var $key = _v30[_v31];
if(truth((compare(method(($g).weapon_set_counts,"get",$key,0),2) >= 0))){out.push($key);}
} return out;}()),{"key":function($key){

return [(-at(($g).weapon_set_counts,$key)),at(($roles).CLASS_NAMES,$key)];
return null;
}});
return null;
};})(null);
var $cycle_set=(function(_d0,_d1){return function($g,$current,$step){
if ($current === undefined) $current = _d0;
if ($step === undefined) $step = _d1;
var $groups = ($active_sets)($g);
if(truth((!truth($groups)))){
return null;
}
if(truth((!contains($groups,$current)))){
return at($groups,0);
}
return at($groups,modulo(plus(method($groups,"index",$current),$step),($len)($groups)));
return null;
};})(null,1);
var $set_rows=function($g,$group){

var $count = method(($g).weapon_set_counts,"get",$group,0);
if(truth((compare($count,2) < 0))){
return [];
}
var $tiers = at(($roles).CLASS_BONUSES,$group);
var $current = ($min)(plus(($len)($tiers),1),$count);
var $rows = [[modulo("\u00a7e%s  \u00b7  \u7f81\u7eca\u8ba1\u6570",at(($roles).CLASS_NAMES,$group)),modulo("\u00a7e%d",$count)]];
method($rows,"append",[modulo("\u00a7a%d \u628a  \u00b7  \u751f\u6548\u4e2d",$current),""]);
for (var _v33=iter(at($tiers,($current - 2))), _v34=0; _v34<_v33.length; _v34++) {
var _v35=_v33[_v34]; var $key = _v35[0]; var $amount = _v35[1];
var _v32=at(($attributes).TEXT,$key); var $name = _v32[0]; var $unit = _v32[1];
var $color = (truth((compare($amount,0) > 0))?"\u00a7a":"\u00a7c");
method($rows,"append",[plus(plus("  ",$color),$name),modulo("%s%+d%s",[$color,$amount,(truth((equal($unit,"pct")))?"\uff05":"")])]);
}
return $rows;
return null;
};
var $sidebar=function($g,$prefix,$secondary,$group,$text,$textures,$hidden){

var $groups = ($active_sets)($g);
if(truth((!truth($groups)))){
method($hidden,"update",[plus($prefix,"_sets"),plus($prefix,"_sets_text")]);
}
if(truth(($group === null))){
var $rows = ($stat_rows)($g,$secondary);
var _v36=["\u5c5e\u6027","\u6b66\u5668\u7f81\u7eca"]; var $title = _v36[0]; var $toggle = _v36[1];
var _v37=(truth($secondary)?["\u4e3b\u8981","\u00a70\u6b21\u8981"]:["\u00a70\u4e3b\u8981","\u6b21\u8981"]); var $left = _v37[0]; var $right = _v37[1];
var $texture = plus($prefix,(truth($secondary)?"_stats_secondary":"_stats_primary"));
} else {
var $rows = ($set_rows)($g,$group);
var _v38=["\u6b66\u5668\u7f81\u7eca","\u67e5\u770b\u5c5e\u6027"]; var $title = _v38[0]; var $toggle = _v38[1];
if(truth((compare(($len)($groups),1) > 0))){
var _v39=["\u2039 \u4e0a\u4e00\u7c7b","\u4e0b\u4e00\u7c7b \u203a"]; var $left = _v39[0]; var $right = _v39[1];
} else {
var _v40=["\u5df2\u6fc0\u6d3b","1 \u7c7b"]; var $left = _v40[0]; var $right = _v40[1];
method($hidden,"update",[plus($prefix,"_primary"),plus($prefix,"_secondary")]);
}
var $texture = plus($prefix,"_stats_sets");
}
put($text,plus($prefix,"_stats_title"),$title);
put($text,plus($prefix,"_sets_text"),$toggle);
var _v41=[$left,$right]; put($text,plus($prefix,"_primary_text"),_v41[0]); put($text,plus($prefix,"_secondary_text"),_v41[1]);
put($textures,plus($prefix,"_sidebar"),plus($TEX,$texture));
for (var _v43=iter(($range)(($len)(($attributes).SECONDARY))), _v44=0; _v44<_v43.length; _v44++) {
var $i = _v43[_v44];
var $keys = [plus($prefix,modulo("_stat%d",$i)),plus($prefix,modulo("_value%d",$i))];
if(truth((compare($i,($len)($rows)) < 0))){
var _v42=at($rows,$i); put($text,at($keys,0),_v42[0]); put($text,at($keys,1),_v42[1]);
} else {
method($hidden,"update",$keys);
}
}
return null;
};
var $stat_rows=function($g,$secondary){

var $rows = (truth($secondary)?[]:[["\u5f53\u524d\u7b49\u7ea7",($str)(($g).level)]]);
for (var _v45=iter((truth($secondary)?($attributes).SECONDARY:($attributes).PRIMARY)), _v46=0; _v46<_v45.length; _v46++) {
var _v47=_v45[_v46]; var $key = _v47[0]; var $name = _v47[1]; var $unit = _v47[2];
var $value = ($g.stat)($key);
var $delta = ($value - method(($engine).DEFAULT_STATS,"get",$key,0));
if(truth((contains(($attributes).LOWER_IS_BETTER,$key)))){
var $delta = (-$delta);
}
var $color = (truth((compare($delta,0) > 0))?"\u00a7a":(truth((compare($delta,0) < 0))?"\u00a7c":"\u00a7f"));
method($rows,"append",[plus($color,($attributes.label)($key)),plus($color,($engine.fmt_num)($value))]);
}
return $rows;
return null;
};
return {"ELEMENTS":$ELEMENTS,
"Element":$Element,
"ITEM_SLOTS":$ITEM_SLOTS,
"SIDEBARS":$SIDEBARS,
"TEX":$TEX,
"WEAPON_SLOTS":$WEAPON_SLOTS,
"_layout":$_layout,
"active_sets":$active_sets,
"art":$art,
"attributes":$attributes,
"catalog":$catalog,
"content":$content,
"cycle_set":$cycle_set,
"engine":$engine,
"page_count":$page_count,
"roles":$roles,
"set_rows":$set_rows,
"sidebar":$sidebar,
"stat_elements":$stat_elements,
"stat_rects":$stat_rects,
"stat_rows":$stat_rows,
"tables":$tables,
"weapon_classes":$weapon_classes};
}());
