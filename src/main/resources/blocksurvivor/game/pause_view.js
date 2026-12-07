// Generated from pause_view.py by tools/compile_game.py
M["pause_view"]=(function(){
var $math=M["math"];
var $art=M["art"];
var $engine=M["engine"];
var $tables=M["tables"];
var $catalog=M["catalog"];
var $shop=M["shop_view"];
var $SCENE_SLOTS = 28;
var $WEAPONS = 6;
var $ITEMS = 12;
var $ACTIONS = ["\u7ee7\u7eed\u6e38\u620f","\u91cd\u65b0\u5f00\u59cb","\u7ed3\u675f\u672c\u8f6e\u6e38\u620f","\u56fe\u9274","\u8bbe\u7f6e","\u8fd4\u56de\u4e3b\u83dc\u5355"];
var $CONFIRM = mapping([[1,"\u4ee5\u76f8\u540c\u89d2\u8272\u548c\u6b66\u5668\u91cd\u65b0\u5f00\u5c40\uff1f"],[2,"\u7ed3\u675f\u672c\u8f6e\u5e76\u67e5\u770b\u7ed3\u7b97\uff1f"],[5,"\u7ed3\u675f\u672c\u8f6e\u5e76\u8fd4\u56de\u4e3b\u83dc\u5355\uff1f"]]);
var $TIP = ["pause_tip","pause_tip_icon","pause_tip_name","pause_tip_meta","pause_tip_body","pause_tip_price"];
var $_layout=function(){

var $parts = [];
var $image=(function(_d0,_d1){return function($name,$rect,$skin,$border,$layer){
if ($border === undefined) $border = _d0;
if ($layer === undefined) $layer = _d1;
method($parts,"append",($shop.Element)($name,"image",$rect,plus(($shop).TEX,$skin),$layer,1,"",$border));
return null;
};})(4,41);
var $label=(function(_d0,_d1){return function($name,$rect,$size,$align){
if ($size === undefined) $size = _d0;
if ($align === undefined) $align = _d1;
var _v1=$rect; var $x = _v1[0]; var $y = _v1[1]; var $w = _v1[2]; var $h = _v1[3];
var $inset = ($max)(0,(($h - times(10,$size)) / 2.0));
method($parts,"append",($shop.Element)($name,"label",[$x,plus($y,$inset),$w,($h - $inset)],"",46,$size,$align,0));
return null;
};})(1.2,"left");
var $button=(function(_d0,_d1){return function($name,$rect,$skin,$size){
if ($skin === undefined) $skin = _d0;
if ($size === undefined) $size = _d1;
method($parts,"append",($shop.Element)($name,"button",$rect,$skin,44,1,"",4));
($label)(plus($name,"_text"),$rect,$size,"center");
return null;
};})("char_button",1.15);
for (var _v2=iter(($range)($SCENE_SLOTS)), _v3=0; _v3<_v2.length; _v3++) {
var $i = _v2[_v3];
($image)(modulo("pause_scene%d",$i),[0,0,1,1],"blank",0,3);
}
($label)("pause_title",[26,26,220,38],2.5);
($label)("pause_clock",[28,70,228,22]);
for (var _v4=iter(($range)(($len)($ACTIONS))), _v5=0; _v5<_v4.length; _v5++) {
var $i = _v4[_v5];
($button)(modulo("pause_action%d",$i),[24,plus(121,times($i,46)),222,39],(truth((equal($i,0)))?"char_go":"char_button"),1.35);
}
($label)("pause_message",[26,95,226,19],1);
for (var _v9=iter([["weapon",28,$WEAPONS],["item",156,$ITEMS]]), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $stem = _v11[0]; var $y = _v11[1]; var $count = _v11[2];
($image)(plus(plus("pause_",$stem),"_panel"),[266,$y,418,(truth((equal($stem,"weapon")))?115:201)],"char_toolbar");
($label)(plus(plus("pause_",$stem),"_title"),[279,plus($y,8),185,25],1.55);
($button)(plus(plus("pause_",$stem),"_page"),[611,plus($y,8),60,25],undefined,0.99);
for (var _v7=iter(($range)($count)), _v8=0; _v8<_v7.length; _v8++) {
var $i = _v7[_v8];
var _v6=[plus(280,times(modulo($i,6),65)),plus(plus($y,43),times(floorDiv($i,6),57))]; var $x = _v6[0]; var $top = _v6[1];
($image)(modulo("pause_%s_slot%d",[$stem,$i]),[$x,$top,53,51],"char_inset");
($image)(modulo("pause_%s_icon%d",[$stem,$i]),[plus($x,6),plus($top,4),41,41],"blank",0,43);
if(truth((equal($stem,"weapon")))){
($label)(modulo("pause_tier%d",$i),[$x,plus($top,35),48,14],1,"right");
}
}
method($parts,"append",($shop.Element)(plus(plus("pause_",$stem),"_hold"),"button",[280,plus($y,43),378,plus(51,times(57,floorDiv(($count - 1),6)))],"blank",47,1,"",0));
}
($button)("pause_sort",[473,164,130,25],undefined,1);
($label)("pause_hold_hint",[279,361,380,24],1.03);
($label)("pause_item_empty",[281,208,380,36],1.1);
($image)("pause_sidebar",at(($shop).SIDEBARS,"pause"),"pause_stats_primary",0);
($label)("pause_stats_title",[709,26,125,28],1.55,"left");
($button)("pause_sets",[843,25,88,29],undefined,1.14);
for (var _v12=iter(($enumerate)(["primary","secondary"])), _v13=0; _v13<_v12.length; _v13++) {
var _v14=_v12[_v13]; var $i = _v14[0]; var $key = _v14[1];
($button)(plus("pause_",$key),[plus(709,times($i,112)),60,106,28],"blank",1.22);
}
method($parts,"extend",($shop.stat_elements)("pause"));
($image)("pause_route",[24,462,918,63],"char_toolbar");
($label)("pause_wave",[37,469,430,21],1.22);
($image)("pause_track",[38,502,888,6],"char_inset",2);
($image)("pause_progress",[38,502,888,6],"char_go",2,42);
($image)("pause_marker",[38,493,23,23],"blank",0,43);
for (var _v15=iter(($range)(4)), _v16=0; _v16<_v15.length; _v16++) {
var $i = _v15[_v16];
var $center = plus(49.5,(times(plus(4,times(5,$i)),865.0) / 19));
($label)(modulo("pause_milestone%d",$i),[($center - 12.5),471,25,18],1,"center");
}
($image)("pause_tip",[698,18,244,432],"char_toolbar",50);
($image)("pause_tip_icon",[711,35,46,46],"blank",0,51);
for (var _v17=iter([["pause_tip_name",[765,35,164,44],1.35],["pause_tip_meta",[712,94,215,32],1.08],["pause_tip_body",[712,138,215,245],1.13],["pause_tip_price",[712,410,215,25],1.03]]), _v18=0; _v18<_v17.length; _v18++) {
var _v19=_v17[_v18]; var $name = _v19[0]; var $rect = _v19[1]; var $size = _v19[2];
method($parts,"append",($shop.Element)($name,"label",$rect,"",52,$size,"left",0));
}
return $parts;
return null;
};
var $ELEMENTS = ($_layout)();
var $inventory=function($g,$stem,$rarity){

if(truth((equal($stem,"weapon")))){
return ($g).weapons;
}
return (truth($rarity)?($sorted)(attr($g,"items"),{"key":function($row){

return (-at(at(($tables).ITEMS,at($row,0)),1));
return null;
}}):attr($g,"items"));
return null;
};
var $equipment_detail=function($g,$stem,$entry){

if(truth((equal($stem,"item")))){
return ($catalog.detail)(0,at($entry,0));
}
var $params = ($g._weapon_params)($entry);
var $rec = ($entry.rec)();
var $fmt = attr($engine,"fmt_num");
var $lines = [modulo("\u4f24\u5bb3  %s",($fmt)(at($params,"dmg"))),modulo("\u66b4\u51fb  %s\uff05  \u00b7  \u00d7%s",[($fmt)(times(($min)(1,($max)(0,at($params,"crit"))),100)),($fmt)(at($params,"critd"))]),modulo("\u653b\u51fb\u95f4\u9694  %.2f \u79d2",(at($params,"cd") / ($engine).TICKS)),modulo("\u51fb\u9000  %s",($fmt)(at($params,"kb"))),modulo("\u5c04\u7a0b  %s",($fmt)(at($params,"rmax")))];
for (var _v20=iter([["npj","\u6bcf\u6b21\u53d1\u5c04"],["prc","\u8d2f\u901a"],["bnc","\u53cd\u5f39"]]), _v21=0; _v21<_v20.length; _v21++) {
var _v22=_v20[_v21]; var $key = _v22[0]; var $caption = _v22[1];
if(truth((function(v){return truth(v)?(compare(at($params,$key),(truth((equal($key,"npj")))?1:0)) > 0):v;})((!truth(at($params,"melee")))))){
method($lines,"append",modulo("%s  %d",[$caption,at($params,$key)]));
}
}
for (var _v23=iter(method($rec,"get","sc",[])), _v24=0; _v24<_v23.length; _v24++) {
var _v25=_v23[_v24]; var $stat = _v25[0]; var $ratio = _v25[1];
method($lines,"append",modulo("\u4f24\u5bb3\u52a0\u6210  %s\uff05 %s",[($fmt)(times($ratio,100)),at(($engine.stat_text)($stat),0)]));
}
method($lines,"extend",method($rec,"get","detail",[]));
var $meta = modulo("%s  \u00b7  %d \u7ea7",[(truth(at($params,"melee"))?"\u8fd1\u6218":"\u8fdc\u7a0b"),($entry).lvl]);
var $classes = ($shop.weapon_classes)($g,($entry).wid);
if(truth($classes)){
var $meta = plus($meta,plus("\n\u7f81\u7eca  ",$classes));
}
return ($catalog.Detail)(($entry).name,($art.weapon_texture)(($entry).wid),$meta,modulo("\u57fa\u7840\u4ef7\u683c  %d \u6750\u6599",($entry.cost)()),method("\n","join",$lines));
return null;
};
var $content=(function(_d0,_d1,_d2,_d3,_d4,_d5,_d6,_d7,_d8,_d9){return function($g,$secondary,$item_page,$weapon_page,$rarity,$mode,$damage,$target_fps,$measured_fps,$group,$sound_volume){
if ($secondary === undefined) $secondary = _d0;
if ($item_page === undefined) $item_page = _d1;
if ($weapon_page === undefined) $weapon_page = _d2;
if ($rarity === undefined) $rarity = _d3;
if ($mode === undefined) $mode = _d4;
if ($damage === undefined) $damage = _d5;
if ($target_fps === undefined) $target_fps = _d6;
if ($measured_fps === undefined) $measured_fps = _d7;
if ($group === undefined) $group = _d8;
if ($sound_volume === undefined) $sound_volume = _d9;
var $text = mapping([["pause_title","\u6218\u6597\u6682\u505c"],["pause_clock",modulo("%s   \u00a77/   \u5269\u4f59 %d \u79d2",[($g).char_name,($int)(($math.ceil)(($g).time_left))])],["pause_wave",plus((truth(($g).endless)?"\u65e0\u5c3d \u00b7 ":""),modulo("\u5371\u9669 %d   \u00a77/   \u00a7f\u7b2c %d \u6ce2",[($g).difficulty,($g).wave]))],["pause_weapon_title",modulo("\u6b66\u5668   \u00a77%d / %d",[($len)(($g).weapons),($g.stat)("weapon_slot")])],["pause_item_title",modulo("\u9053\u5177   \u00a77%d",($len)(attr($g,"items")))],["pause_sort_text",(truth($rarity)?"\u6309\u7a00\u6709\u5ea6":"\u6309\u83b7\u5f97\u987a\u5e8f")],["pause_item_empty","\u00a77\u5c1a\u672a\u6301\u6709\u9053\u5177"],["pause_hold_hint","\u00a77\u957f\u6309\u6b66\u5668\u6216\u9053\u5177\u56fe\u6807\u67e5\u770b\u8be6\u60c5"]]);
var _v26=[($set)($TIP),mapping([["pause_marker",plus(($art).CHARACTER_DIR,($g).char_id)]])]; var $hidden = _v26[0]; var $sprites = _v26[1];
var $actions = $ACTIONS;
if(truth((equal($mode,"settings")))){
var $actions = ["\u8fd4\u56de\u6682\u505c\u83dc\u5355",plus("\u4f24\u5bb3\u98d8\u5b57   ",(truth($damage)?"\u00a7a\u5f00":"\u00a77\u5173")),modulo("\u6218\u6597\u5e27\u7387\u4e0a\u9650   \u00a7a%d \u5e27",$target_fps),plus("\u97f3\u6548\u97f3\u91cf   ",(truth($sound_volume)?modulo("\u00a7a%d%%",$sound_volume):"\u00a77\u9759\u97f3")),"\u81ea\u5b9a\u4e49\u6447\u6746"];
put($text,"pause_title","\u6218\u6597\u8bbe\u7f6e");
put($text,"pause_clock",(truth(($measured_fps !== null))?modulo("\u6700\u8fd1\u6218\u6597\u5b9e\u6d4b   %.0f FPS",$measured_fps):"\u7ee7\u7eed\u6218\u6597\u540e\u6d4b\u91cf\u5e27\u7387"));
} else {
if(truth((contains($CONFIRM,$mode)))){
put($text,"pause_message",at($CONFIRM,$mode));
var $actions = ["\u53d6\u6d88",plus("\u786e\u8ba4",at($ACTIONS,$mode))];
}
}
for (var _v27=iter(($range)(($len)($ACTIONS))), _v28=0; _v28<_v27.length; _v28++) {
var $i = _v27[_v28];
var $key = modulo("pause_action%d",$i);
if(truth((compare($i,($len)($actions)) < 0))){
put($text,plus($key,"_text"),at($actions,$i));
} else {
method($hidden,"update",[$key,plus($key,"_text")]);
}
}
if(truth((!contains($CONFIRM,$mode)))){
method($hidden,"add","pause_message");
}
if(truth((function(v){return truth(v)?v:(!truth((function(v){return truth(v)?v:attr($g,"items");})(($g).weapons)));})(($mode !== null)))){
method($hidden,"add","pause_hold_hint");
}
var $items = ($inventory)($g,"item",$rarity);
if(truth($items)){
method($hidden,"add","pause_item_empty");
}
for (var _v34=iter([["weapon",($g).weapons,$weapon_page,$WEAPONS],["item",$items,$item_page,$ITEMS]]), _v35=0; _v35<_v34.length; _v35++) {
var _v36=_v34[_v35]; var $stem = _v36[0]; var $entries = _v36[1]; var $page = _v36[2]; var $size = _v36[3];
if(truth((function(v){return truth(v)?v:($mode !== null);})((!truth($entries))))){
method($hidden,"add",plus(plus("pause_",$stem),"_hold"));
}
var $key = plus(plus("pause_",$stem),"_page");
var $pages = ($shop.page_count)($entries,$size);
put($text,plus($key,"_text"),modulo("%d/%d >",[plus($page,1),$pages]));
if(truth((equal($pages,1)))){
method($hidden,"update",[$key,plus($key,"_text")]);
}
for (var _v32=iter(($range)($size)), _v33=0; _v33<_v32.length; _v33++) {
var $i = _v32[_v33];
var $at = plus(times($page,$size),$i);
var _v31=(function(){var out=[];for (var _v29=iter(["icon","slot"]), _v30=0; _v30<_v29.length; _v30++) {
var $part = _v29[_v30];
out.push(modulo("pause_%s_%s%d",[$stem,$part,$i]));
} return out;}()); var $icon = _v31[0]; var $slot = _v31[1];
if(truth((compare($at,($len)($entries)) >= 0))){
method($hidden,"update",[$icon,$slot]);
if(truth((equal($stem,"weapon")))){
method($hidden,"add",modulo("pause_tier%d",$i));
}
} else {
if(truth((equal($stem,"weapon")))){
put($sprites,$slot,($art.weapon_level_frame)((at($entries,$at)).lvl));
put($sprites,$icon,($art.weapon_texture)((at($entries,$at)).wid));
put($text,modulo("pause_tier%d",$i),modulo("\u00a7e%d",(at($entries,$at)).lvl));
} else {
put($sprites,$icon,($art.survivor_item_texture)(at(at($entries,$at),0)));
}
}
}
}
($shop.sidebar)($g,"pause",$secondary,$group,$text,$sprites,$hidden);
var $offset = times(floorDiv(($max)(0,(($g).wave - 1)),($g).total_waves),($g).total_waves);
for (var _v37=iter(($range)(4)), _v38=0; _v38<_v37.length; _v38++) {
var $i = _v37[_v38];
put($text,modulo("pause_milestone%d",$i),modulo("\u00a77%d",plus($offset,floorDiv(times(plus($i,1),($g).total_waves),4))));
}
return [$text,$sprites,$hidden];
return null;
};})(false,0,0,false,null,true,120,null,null,100);
var $route_rects=function($g){

var $fraction = (modulo(($max)(0,(($g).wave - 1)),($g).total_waves) / ($float)(($max)(1,(($g).total_waves - 1))));
var $distance = times(865,($min)(1,($max)(0,$fraction)));
return [[38,502,plus($distance,12),6],[plus(38,$distance),493,23,23]];
return null;
};
return {"ACTIONS":$ACTIONS,
"CONFIRM":$CONFIRM,
"ELEMENTS":$ELEMENTS,
"ITEMS":$ITEMS,
"SCENE_SLOTS":$SCENE_SLOTS,
"TIP":$TIP,
"WEAPONS":$WEAPONS,
"_layout":$_layout,
"art":$art,
"catalog":$catalog,
"content":$content,
"engine":$engine,
"equipment_detail":$equipment_detail,
"inventory":$inventory,
"route_rects":$route_rects,
"shop":$shop,
"tables":$tables};
}());
