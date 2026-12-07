// Generated from layout.py by tools/compile_game.py
M["layout"]=(function(){
var $math=M["math"];
var $re=M["re"];
var $strikes=M["strikes"];
var $DESIGN_W = 960;
var $DESIGN_H = 540;
var $MAX_LIVE_CONTROLS = 240;
var $BUTTON_LABEL_H = 20;
var $button_label_rect=function($x,$y,$w,$h){

return [$x,plus($y,floorDiv(($h - $BUTTON_LABEL_H),2)),$w,$BUTTON_LABEL_H];
return null;
};
var $HOME = mapping([["home_scene",[0,0,$DESIGN_W,$DESIGN_H]],["home_title",[67,91,292,146]],["home_play",[68,273,292,52]],["home_catalog",[68,335,126,42]],["home_exit",[202,335,158,42]],["home_fps",[68,387,292,42]],["home_prizes",[68,439,292,42]]]);
var $HOME_BUTTONS = ["home_play","home_catalog","home_exit","home_fps","home_prizes"];
var $HOME_CAPTIONS = mapping([["home_play","\u5f00\u59cb\u6e38\u620f"],["home_catalog","\u56fe\u9274"],["home_exit","\u8fd4\u56de\u4e16\u754c"],["home_fps","\u6218\u6597\u5e27\u7387\u4e0a\u9650"],["home_prizes","\u7ea2\u77f3\u62bd\u5956\u673a"]]);
var $HOME_SKINS = mapping([["home_play","home_go"],["home_catalog","home_book"],["home_exit","home_exit"],["home_fps","home_fps"],["home_prizes","home_go"]]);
var $home_label_rect=function($name){

var _v1=at($HOME,$name); var $x = _v1[0]; var $y = _v1[1]; var $w = _v1[2]; var $h = _v1[3];
var $inset = (truth((equal($name,"home_play")))?40:29);
var $line = (truth((equal($name,"home_play")))?20:16);
return [plus($x,$inset),plus($y,floorDiv(($h - $line),2)),(($w - $inset) - 7),floorDiv(plus($h,$line),2)];
return null;
};
var $CATALOG_COLS = 6;
var $CATALOG_SLOTS = times($CATALOG_COLS,4);
var $CATALOG_TABS = ["catalog_items","catalog_weapons","catalog_enemies"];
var $CATALOG_BUTTONS = plus(["catalog_back","catalog_sort","catalog_prev","catalog_next","catalog_tier"],$CATALOG_TABS);
var $CATALOG = mapping([["catalog_scene",[0,0,$DESIGN_W,$DESIGN_H]],["catalog_frame",[29,22,902,496]],["catalog_back",[48,38,108,38]],["catalog_title",[310,34,340,44]],["catalog_items",[226,84,164,44]],["catalog_weapons",[398,84,164,44]],["catalog_enemies",[570,84,164,44]],["catalog_tab_line",[236,121,144,4]],["catalog_grid",[48,138,449,360]],["catalog_detail",[505,138,407,360]],["catalog_sort",[63,151,181,36]],["catalog_count",[265,150,217,38]],["catalog_focus",[65,195,63,60]],["catalog_prev",[65,455,106,32]],["catalog_page_num",[185,454,175,34]],["catalog_next",[375,455,106,32]],["catalog_detail_frame",[529,163,92,92]],["catalog_detail_icon",[541,175,68,68]],["catalog_name",[636,161,253,40]],["catalog_meta",[637,201,250,29]],["catalog_price",[637,226,250,27]],["catalog_divider",[529,267,356,3]],["catalog_info",[529,284,362,178]],["catalog_tier",[697,450,188,36]]]);
var $catalog_slot_rect=function($index){

return [plus(65,times(modulo($index,$CATALOG_COLS),71)),plus(195,times(floorDiv($index,$CATALOG_COLS),63)),63,60];
return null;
};
var $catalog_icon_rect=function($index){

var _v2=($catalog_slot_rect)($index); var $x = _v2[0]; var $y = _v2[1]; var $w = _v2[2]; var $h = _v2[3];
return [plus($x,9),plus($y,7),($w - 18),($h - 14)];
return null;
};
var $catalog_label_rect=function($name){

var _v3=at($CATALOG,$name); var $x = _v3[0]; var $y = _v3[1]; var $w = _v3[2]; var $h = _v3[3];
return [$x,plus($y,floorDiv(($h - 16),2)),$w,floorDiv(plus($h,16),2)];
return null;
};
var $ENEMY_SLOTS = 60;
var $BULLET_SLOTS = 30;
var $GROUND_SLOTS = 48;
var $DMG_SLOTS = 10;
var $PLAYER_SIZE = 44;
var $BATTLE_WEAPON_SLOTS = ($strikes).ORBIT_SLOTS;
var $ATTACK_SLOTS = 6;
var $IMPACT_SLOTS = 6;
var $HOTBAR_SLOTS = 6;
var $HUD = mapping([["hp_bg",[20,8,158,32]],["hp_text",[41,10,131,16]],["hp_fill",[26,30,146,5]],["wave_panel",[380,6,200,46]],["wave_text",[380,9,200,22]],["time_text",[380,29,200,18]],["mat_icon",[666,8,20,20]],["mat_text",[690,10,90,18]],["lvl_text",[801,10,134,16]],["xp_bg",[782,8,158,32]],["xp_fill",[788,30,146,5]],["kill_text",[666,30,120,16]],["notice",[280,444,400,20]],["hotbar_x",348],["hotbar_y",484],["hotbar_step",44],["hotbar_size",40],["hotbar_next",[614,486,36,36]],["btn_pause",[884,488,64,40]],["stick_base",[14,424,104,104]],["stick_knob",[46,456,44,44]]]);
var $hp_display=function($hud){

var $maximum = ($max)(0,($int)(at($hud,"max_hp")));
var $hp = ($max)(0.0,($min)(($float)($maximum),at($hud,"hp")));
var $ratio = (truth($maximum)?($hp / $maximum):0.0);
return [modulo("%d / %d",[($int)(($math.ceil)($hp)),$maximum]),times(at(at($HUD,"hp_fill"),2),$ratio)];
return null;
};
var $xp_display=function($hud){

var _v4=[at($hud,"xp"),at($hud,"next_xp")]; var $current = _v4[0]; var $target = _v4[1];
var $ratio = (truth((compare($target,0) > 0))?($max)(0.0,($min)(1.0,($current / ($float)($target)))):0.0);
var $label = modulo("%d\u7ea7  %d/%d",[at($hud,"level"),($max)(0,$current),$target]);
return [$label,times(at(at($HUD,"xp_fill"),2),$ratio)];
return null;
};
var $CHAR_COLS = 12;
var $CHAR_SLOTS = times($CHAR_COLS,2);
var $CHAR_GEAR_SLOTS = 5;
var $CHAR_GEAR_HOLD_SECONDS = 0.2;
var $CHAR_PICKER = mapping([["char_header",[28,18,904,54]],["char_back",[48,29,92,30]],["char_title",[256,28,448,35]],["char_detail",[28,84,670,224]],["char_portrait_frame",[44,96,194,128]],["char_portrait",[81,100,120,120]],["char_name",[253,96,426,30]],["char_traits",[253,133,426,167]],["char_gear_panel",[44,229,194,71]],["char_gear",[51,232,112,20]],["char_gear_hint",[53,262,176,24]],["char_gear_prev",[165,231,32,22]],["char_gear_next",[200,231,32,22]],["char_gear_tip",[244,90,446,211]],["char_gear_tip_title",[257,102,418,27]],["char_gear_tip_body",[257,139,418,152]],["char_options",[708,84,224,224]],["char_option_title",[721,106,198,24]],["char_diff_minus",[721,143,38,35]],["char_diff_plus",[881,143,38,35]],["char_difficulty",[761,147,118,26]],["char_remove",[721,190,80,36]],["char_fuse",[805,190,114,36]],["char_confirm",[721,239,198,44]],["char_roster",[28,320,904,204]],["char_roster_title",[52,333,392,22]],["char_page_caption",[451,334,213,22]],["char_prev",[679,326,108,34]],["char_next",[802,326,108,34]]]);
var $char_slot_rect=function($index){

return [plus(51,times(modulo($index,$CHAR_COLS),72)),plus(367,times(floorDiv($index,$CHAR_COLS),73)),64,64];
return null;
};
var $char_icon_rect=function($index){

var _v5=($char_slot_rect)($index); var $x = _v5[0]; var $y = _v5[1]; var $w = _v5[2]; var $h = _v5[3];
return [plus($x,6),plus($y,6),($w - 12),($h - 12)];
return null;
};
var $char_gear_rect=function($index){

return [plus(51,times($index,37)),258,34,34];
return null;
};
var $char_gear_icon_rect=function($index){

var _v6=($char_gear_rect)($index); var $x = _v6[0]; var $y = _v6[1]; var $w = _v6[2]; var $h = _v6[3];
return [plus($x,5),plus($y,5),($w - 10),($h - 10)];
return null;
};
var $CHAR_BUTTONS = ["char_back","char_diff_minus","char_diff_plus","char_confirm","char_remove","char_fuse","char_prev","char_next","char_gear_prev","char_gear_next"];
var $CHAR_GEAR_TIP = ["char_gear_tip","char_gear_tip_title","char_gear_tip_body"];
var $_TRAIT_TOKEN = ($re.compile)("\u00a7.|[+-]?[0-9]+(?:\\.[0-9]+)?[\uff05%]?|[A-Za-z]+|.");
var $fit_character_traits=function($traits,$width,$height){

var $encoded = ($bool)((function(v){return truth(v)?($isinstance)(at($traits,0),$bytes):v;})($traits));
var $paragraphs = (function(){var out=[];for (var _v7=iter($traits), _v8=0; _v8<_v7.length; _v8++) {
var $t = _v7[_v8];
out.push(($_TRAIT_TOKEN.findall)((truth($encoded)?method($t,"decode","utf-8"):$t)));
} return out;}());
var $scale = 2.0;
while(truth(true)){
var $lines = [];
for (var _v15=iter($paragraphs), _v16=0; _v16<_v15.length; _v16++) {
var $tokens = _v15[_v16];
var _v9=["\u00a7f",[],0]; var $color = _v9[0]; var $line = _v9[1]; var $used = _v9[2];
for (var _v13=iter($tokens), _v14=0; _v14<_v13.length; _v14++) {
var $token = _v13[_v14];
if(truth(method($token,"startswith","\u00a7"))){
var $color = $token;
method($line,"append",$color);
continue;
}
var $advance = ($sum)((function(){var out=[];for (var _v10=iter($token), _v11=0; _v11<_v10.length; _v11++) {
var $c = _v10[_v11];
out.push((truth((compare(($ord)($c),128) < 0))?6:10));
} return out;}()));
if(truth((function(v){return truth(v)?(compare(times(plus($used,$advance),$scale),($width - 4)) > 0):v;})($used))){
method($lines,"append",method("","join",$line));
var _v12=[[$color],0]; var $line = _v12[0]; var $used = _v12[1];
}
if(truth((!truth($line)))){
method($line,"append",$color);
}
method($line,"append",$token);
var $used = plus($used,$advance);
}
method($lines,"append",method("","join",$line));
}
if(truth((compare(times(times(($len)($lines),11),$scale),($height - 3)) <= 0))){
break;
}
var $scale = times($scale,0.94);
}
var $text = method("\n","join",$lines);
return [(truth($encoded)?method($text,"encode","utf-8"):$text),$scale];
return null;
};
var $START_WEAPON_SLOTS = 9;
var $START_PICKER = mapping([["start_header",[42,18,876,54]],["start_back",[60,30,95,30]],["start_title",[250,28,460,34]],["start_character",[42,86,519,286]],["start_portrait_frame",[62,106,153,194]],["start_portrait",[67,131,143,143]],["start_character_name",[230,106,312,32]],["start_traits",[230,146,312,157]],["start_gear_panel",[62,312,479,47]],["start_gear_label",[75,324,130,24]],["start_details",[574,86,344,286]],["start_weapon_frame",[594,106,66,66]],["start_weapon_icon",[604,116,46,46]],["start_weapon_name",[675,110,225,28]],["start_weapon_meta",[675,142,225,24]],["start_stat_labels",[596,184,113,106]],["start_stats",[716,184,182,106]],["start_random_hint",[596,186,302,80]],["start_weapon_extra",[596,292,302,35]],["start_confirm",[594,328,304,30]],["start_inventory",[42,386,876,132]],["start_inventory_title",[63,399,390,22]],["start_page",[587,400,128,21]],["start_prev",[726,396,77,28]],["start_next",[814,396,82,28]]]);
var $START_BUTTONS = ["start_back","start_confirm","start_prev","start_next"];
var $start_weapon_rect=(function(_d0){return function($index,$count){
if ($count === undefined) $count = _d0;
var $step = 80;
return [plus(floorDiv(($DESIGN_W - times($count,$step)),2),times($index,$step)),435,80,61];
return null;
};})(plus($START_WEAPON_SLOTS,1));
var $start_weapon_slot_rect=(function(_d0){return function($index,$count){
if ($count === undefined) $count = _d0;
var _v17=($start_weapon_rect)($index,$count); var $x = _v17[0]; var $y = _v17[1]; var $_ = _v17[2]; var $h = _v17[3];
return [plus($x,10),$y,60,$h];
return null;
};})(plus($START_WEAPON_SLOTS,1));
var $start_weapon_icon_rect=(function(_d0){return function($index,$count){
if ($count === undefined) $count = _d0;
var _v18=($start_weapon_rect)($index,$count); var $x = _v18[0]; var $y = _v18[1]; var $_ = _v18[2]; var $_ = _v18[3];
return [plus($x,22),plus($y,10),36,36];
return null;
};})(plus($START_WEAPON_SLOTS,1));
var $start_weapon_name_rect=(function(_d0){return function($index,$count){
if ($count === undefined) $count = _d0;
var _v19=($start_weapon_rect)($index,$count); var $x = _v19[0]; var $y = _v19[1]; var $w = _v19[2]; var $_ = _v19[3];
return [$x,plus($y,61),$w,18];
return null;
};})(plus($START_WEAPON_SLOTS,1));
var $start_gear_rect=function($index){

return [plus(207,times($index,47)),318,35,35];
return null;
};
var $start_gear_icon_rect=function($index){

var _v20=($start_gear_rect)($index); var $x = _v20[0]; var $y = _v20[1]; var $w = _v20[2]; var $h = _v20[3];
return [plus($x,4),plus($y,4),($w - 8),($h - 8)];
return null;
};
var $MENU_PANEL = [90,36,780,468];
var $MENU_TITLE = [110,44,740,30];
var $MENU_HINT = [110,478,740,20];
var $MENU_CLOSE = [800,46,56,26];
var $OVER_PANEL = [240,120,480,300];
var $OVER_TITLE = [260,132,440,36];
var $OVER_INFO = [270,180,420,84];
var $BTN_ENDLESS = [270,266,420,40];
var $BTN_PRIZES = [270,370,420,35];
var $BTN_AGAIN = [270,320,190,40];
var $BTN_QUIT = [500,320,190,40];
var $LAYERS = mapping([["floor",0],["ground",3],["enemy",4],["bullet",6],["player",7],["attack",8],["battle_weapon",9],["impact",10],["dmg",11],["hud",20],["hud_text",22],["stick",24],["menu_dim",40],["menu",41],["menu_text",43],["menu_btn",44],["tooltip",60]]);
return {"ATTACK_SLOTS":$ATTACK_SLOTS,
"BATTLE_WEAPON_SLOTS":$BATTLE_WEAPON_SLOTS,
"BTN_AGAIN":$BTN_AGAIN,
"BTN_ENDLESS":$BTN_ENDLESS,
"BTN_PRIZES":$BTN_PRIZES,
"BTN_QUIT":$BTN_QUIT,
"BULLET_SLOTS":$BULLET_SLOTS,
"BUTTON_LABEL_H":$BUTTON_LABEL_H,
"CATALOG":$CATALOG,
"CATALOG_BUTTONS":$CATALOG_BUTTONS,
"CATALOG_COLS":$CATALOG_COLS,
"CATALOG_SLOTS":$CATALOG_SLOTS,
"CATALOG_TABS":$CATALOG_TABS,
"CHAR_BUTTONS":$CHAR_BUTTONS,
"CHAR_COLS":$CHAR_COLS,
"CHAR_GEAR_HOLD_SECONDS":$CHAR_GEAR_HOLD_SECONDS,
"CHAR_GEAR_SLOTS":$CHAR_GEAR_SLOTS,
"CHAR_GEAR_TIP":$CHAR_GEAR_TIP,
"CHAR_PICKER":$CHAR_PICKER,
"CHAR_SLOTS":$CHAR_SLOTS,
"DESIGN_H":$DESIGN_H,
"DESIGN_W":$DESIGN_W,
"DMG_SLOTS":$DMG_SLOTS,
"ENEMY_SLOTS":$ENEMY_SLOTS,
"GROUND_SLOTS":$GROUND_SLOTS,
"HOME":$HOME,
"HOME_BUTTONS":$HOME_BUTTONS,
"HOME_CAPTIONS":$HOME_CAPTIONS,
"HOME_SKINS":$HOME_SKINS,
"HOTBAR_SLOTS":$HOTBAR_SLOTS,
"HUD":$HUD,
"IMPACT_SLOTS":$IMPACT_SLOTS,
"LAYERS":$LAYERS,
"MAX_LIVE_CONTROLS":$MAX_LIVE_CONTROLS,
"MENU_CLOSE":$MENU_CLOSE,
"MENU_HINT":$MENU_HINT,
"MENU_PANEL":$MENU_PANEL,
"MENU_TITLE":$MENU_TITLE,
"OVER_INFO":$OVER_INFO,
"OVER_PANEL":$OVER_PANEL,
"OVER_TITLE":$OVER_TITLE,
"PLAYER_SIZE":$PLAYER_SIZE,
"START_BUTTONS":$START_BUTTONS,
"START_PICKER":$START_PICKER,
"START_WEAPON_SLOTS":$START_WEAPON_SLOTS,
"_TRAIT_TOKEN":$_TRAIT_TOKEN,
"button_label_rect":$button_label_rect,
"catalog_icon_rect":$catalog_icon_rect,
"catalog_label_rect":$catalog_label_rect,
"catalog_slot_rect":$catalog_slot_rect,
"char_gear_icon_rect":$char_gear_icon_rect,
"char_gear_rect":$char_gear_rect,
"char_icon_rect":$char_icon_rect,
"char_slot_rect":$char_slot_rect,
"fit_character_traits":$fit_character_traits,
"home_label_rect":$home_label_rect,
"hp_display":$hp_display,
"start_gear_icon_rect":$start_gear_icon_rect,
"start_gear_rect":$start_gear_rect,
"start_weapon_icon_rect":$start_weapon_icon_rect,
"start_weapon_name_rect":$start_weapon_name_rect,
"start_weapon_rect":$start_weapon_rect,
"start_weapon_slot_rect":$start_weapon_slot_rect,
"strikes":$strikes,
"xp_display":$xp_display};
}());
