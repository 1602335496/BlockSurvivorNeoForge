// Generated from survivor_main.py by tools/compile_game.py
M["survivor_main"]=(function(){
var $math=M["math"];
var $time=M["time"];
var $deque=M["collections"].deque;
var $clientApi=M["extraClientApi"];
var $art=M["art"];
var $rewards=M["rewards"];
var $progression=M["progression"];
var $E=M["engine"];
var $T=M["tables"];
var $battle_art=M["battle_art"];
var $shop_view=M["shop_view"];
var $upgrade_view=M["upgrade_view"];
var $pause_view=M["pause_view"];
var $catalog=M["catalog"];
var $sound=M["sound"];
var $prize_view=M["prize_view"];
var $stick_layout=M["stick_layout"];
var $L=M["layout"];
var $SCALES=M["label_scales"].SCALES;
var $ScreenNode = ($clientApi.GetScreenNodeCls)();
var $factory = ($clientApi.GetEngineCompFactory)();
var $levelId = ($clientApi.GetLevelId)();
var $MOD = "survivor";
var $CLIENT_SYS = "survivor_client";
var $FRAME_CONFIG = "survivor_battle_framerate";
var $SOUND_CONFIG = "survivor_sound";
var $VOLUMES = [100,65,35,0];
var $CLOCK = (function(v){return truth(v)?v:(truth((equal(($clientApi.GetPlatform)(),0)))?($time).clock:($time).time);})(($getattr)($time,"perf_counter",null));
var $_dbg=function($msg){

logMessage(modulo("[survivor/ui] %s",$msg));
return null;
};
var $_names=function(){

return plus($HUD_NAMES,$WORLD_NAMES);
return null;
};
var $_hud_names=function(){

var $hud = ["wave_panel","wave_text","time_text","hp_bg","hp_fill","hp_text","mat_icon","mat_text","lvl_text","xp_bg","xp_fill","kill_text","notice","btn_pause","btn_pause_text","stick_base","stick_knob","stick_hit","floor"];
for (var _v1=iter(($range)(($L).HOTBAR_SLOTS)), _v2=0; _v2<_v1.length; _v2++) {
var $i = _v1[_v2];
var $hud = plus($hud,[modulo("weapon_slot%d",$i),modulo("weapon_ico%d",$i),modulo("weapon_lv%d",$i)]);
}
return $hud;
return null;
};
var $_world_names=function(){

var $names = ["player","hotbar_next"];
for (var _v5=iter([["battle_weapon",($L).BATTLE_WEAPON_SLOTS],["attack",($L).ATTACK_SLOTS],["impact",($L).IMPACT_SLOTS]]), _v6=0; _v6<_v5.length; _v6++) {
var _v7=_v5[_v6]; var $prefix = _v7[0]; var $count = _v7[1];
method($names,"extend",(function(){var out=[];for (var _v3=iter(($range)($count)), _v4=0; _v4<_v3.length; _v4++) {
var $i = _v3[_v4];
out.push(plus($prefix,($str)($i)));
} return out;}()));
}
for (var _v8=iter(($range)(($L).ENEMY_SLOTS)), _v9=0; _v9<_v8.length; _v9++) {
var $i = _v8[_v9];
method($names,"append",modulo("enemy%d",$i));
}
for (var _v10=iter(($range)(($L).BULLET_SLOTS)), _v11=0; _v11<_v10.length; _v11++) {
var $i = _v10[_v11];
method($names,"append",modulo("bullet%d",$i));
}
method($names,"extend",(function(){var out=[];for (var _v12=iter(($range)(($L).GROUND_SLOTS)), _v13=0; _v13<_v12.length; _v13++) {
var $i = _v12[_v13];
out.push(modulo("ground%d",$i));
} return out;}()));
for (var _v14=iter(($range)(($L).DMG_SLOTS)), _v15=0; _v15<_v14.length; _v15++) {
var $i = _v14[_v15];
method($names,"append",modulo("dmg%d",$i));
}
return $names;
return null;
};
var $_menu_names=function(){

var $common = ["menu_dim","menu_panel","menu_title","menu_hint","menu_close","menu_close_text"];
var $ups = plus(["up_backdrop"],(function(){var out=[];for (var _v16=iter(($upgrade_view).ELEMENTS), _v17=0; _v17<_v16.length; _v17++) {
var $part = _v16[_v17];
out.push(($part).name);
} return out;}()));
var $shop = plus(["shop_backdrop"],(function(){var out=[];for (var _v18=iter(($shop_view).ELEMENTS), _v19=0; _v19<_v18.length; _v19++) {
var $part = _v18[_v19];
out.push(($part).name);
} return out;}()));
var $pause = plus(["pause_dim"],(function(){var out=[];for (var _v20=iter(($pause_view).ELEMENTS), _v21=0; _v21<_v20.length; _v21++) {
var $part = _v20[_v21];
out.push(($part).name);
} return out;}()));
var $over = ["over_panel","over_title","over_info","btn_endless","btn_endless_text","btn_again","btn_again_text","btn_quit","btn_quit_text","btn_prizes","btn_prizes_text"];
return [$common,$ups,$shop,$pause,$over];
return null;
};
var _v22=($_menu_names)(); var $MENU_COMMON = _v22[0]; var $UP_ROWS = _v22[1]; var $SHOP = _v22[2]; var $PAUSE = _v22[3]; var $OVER = _v22[4];
var $HUD_NAMES = ($_hud_names)();
var $WORLD_NAMES = ($_world_names)();
var $HOME_NAMES = plus(plus(["home_matte"],($tuple)(($L).HOME)),($tuple)((function(){var out=[];for (var _v23=iter(($L).HOME_BUTTONS), _v24=0; _v24<_v23.length; _v24++) {
var $name = _v23[_v24];
out.push(plus($name,"_text"));
} return out;}())));
var $CATALOG_SLOTS = [["catalog_slot",attr($L,"catalog_slot_rect")],["catalog_icon",attr($L,"catalog_icon_rect")]];
var $CATALOG_NAMES = plus(plus(plus(["catalog_matte"],($tuple)(($L).CATALOG)),($tuple)((function(){var out=[];for (var _v25=iter(($L).CATALOG_BUTTONS), _v26=0; _v26<_v25.length; _v26++) {
var $name = _v25[_v26];
out.push(plus($name,"_text"));
} return out;}()))),($tuple)((function(){var out=[];for (var _v29=iter($CATALOG_SLOTS), _v30=0; _v30<_v29.length; _v30++) {
var _v31=_v29[_v30]; var $prefix = _v31[0]; var $_ = _v31[1];
for (var _v27=iter(($range)(($L).CATALOG_SLOTS)), _v28=0; _v28<_v27.length; _v28++) {
var $i = _v27[_v28];
out.push(plus($prefix,($str)($i)));
}
} return out;}())));
var $CHAR_CHILD_PATHS = (function(){var out=mapping([]);for (var _v32=iter(($range)(($L).CHAR_SLOTS)), _v33=0; _v33<_v32.length; _v33++) {
var $i = _v32[_v33];
put(out,modulo("char_tile%d",$i),modulo("char_hit%d/default",$i));
} return out;}());
var $CHAR_NAMES = plus(plus(plus(plus(plus(["char_backdrop"],($tuple)(($L).CHAR_PICKER)),($tuple)((function(){var out=[];for (var _v34=iter(($L).CHAR_BUTTONS), _v35=0; _v35<_v34.length; _v35++) {
var $name = _v34[_v35];
out.push(plus($name,"_text"));
} return out;}()))),($tuple)((function(){var out=[];for (var _v38=iter(($range)(($L).CHAR_SLOTS)), _v39=0; _v39<_v38.length; _v39++) {
var $i = _v38[_v39];
for (var _v36=iter(["char_icon","char_hit"]), _v37=0; _v37<_v36.length; _v37++) {
var $prefix = _v36[_v37];
out.push(plus($prefix,($str)($i)));
}
} return out;}()))),($tuple)((function(){var out=[];for (var _v42=iter(($range)(($L).CHAR_GEAR_SLOTS)), _v43=0; _v43<_v42.length; _v43++) {
var $i = _v42[_v43];
for (var _v40=iter(["char_gear_icon","char_gear_hit"]), _v41=0; _v41<_v40.length; _v41++) {
var $prefix = _v40[_v41];
out.push(plus($prefix,($str)($i)));
}
} return out;}()))),($tuple)($CHAR_CHILD_PATHS));
var $START_CHOICES = [["start_choice_slot",attr($L,"start_weapon_slot_rect")],["start_choice_hit",attr($L,"start_weapon_slot_rect")],["start_choice_icon",attr($L,"start_weapon_icon_rect")],["start_choice_name",attr($L,"start_weapon_name_rect")]];
var $START_NAMES = plus(plus(plus(plus(["start_backdrop"],($tuple)(($L).START_PICKER)),($tuple)((function(){var out=[];for (var _v44=iter(($L).START_BUTTONS), _v45=0; _v45<_v44.length; _v45++) {
var $name = _v44[_v45];
out.push(plus($name,"_text"));
} return out;}()))),($tuple)((function(){var out=[];for (var _v48=iter(($range)(($L).CHAR_GEAR_SLOTS)), _v49=0; _v49<_v48.length; _v49++) {
var $i = _v48[_v49];
for (var _v46=iter(["start_gear_slot","start_gear_icon"]), _v47=0; _v47<_v46.length; _v47++) {
var $prefix = _v46[_v47];
out.push(plus($prefix,($str)($i)));
}
} return out;}()))),($tuple)((function(){var out=[];for (var _v53=iter(($range)(plus(($L).START_WEAPON_SLOTS,1))), _v54=0; _v54<_v53.length; _v54++) {
var $i = _v53[_v54];
for (var _v50=iter($START_CHOICES), _v51=0; _v51<_v50.length; _v51++) {
var _v52=_v50[_v51]; var $prefix = _v52[0]; var $_ = _v52[1];
out.push(plus($prefix,($str)($i)));
}
} return out;}())));
var $PAGE_NAMES = mapping([["stick_editor",($tuple)(($stick_layout).EDITOR)],["lottery_page",plus(["draw_backdrop"],(function(){var out=[];for (var _v55=iter(($prize_view).ELEMENTS), _v56=0; _v56<_v55.length; _v56++) {
var $part = _v55[_v56];
out.push(($part).name);
} return out;}()))],["home_page",$HOME_NAMES],["catalog_page",$CATALOG_NAMES],["world_page",$WORLD_NAMES],["character_page",$CHAR_NAMES],["select_page",$START_NAMES],["upgrade_page",$UP_ROWS],["shop_page",$SHOP],["pause_page",$PAUSE],["over_page",$OVER]]);
var $PAGE_BY_STATE = mapping([["lottery","lottery_page"],["home","home_page"],["catalog","catalog_page"],["char","character_page"],["weapon","select_page"],["wave","world_page"],["levelup","upgrade_page"],["shop","shop_page"],["over","over_page"]]);
var $_rects=function(){

var $H = ($L).HUD;
var $r = mapping([["player",[0,0,($L).PLAYER_SIZE,($L).PLAYER_SIZE]]]);
method($r,"update",($L).HOME);
method($r,"update",($stick_layout).EDITOR);
method($r,"update",($L).CATALOG);
for (var _v57=iter(($L).CATALOG_BUTTONS), _v58=0; _v58<_v57.length; _v58++) {
var $name = _v57[_v58];
put($r,plus($name,"_text"),($L.catalog_label_rect)($name));
}
for (var _v61=iter($CATALOG_SLOTS), _v62=0; _v62<_v61.length; _v62++) {
var _v63=_v61[_v62]; var $prefix = _v63[0]; var $rect = _v63[1];
for (var _v59=iter(($range)(($L).CATALOG_SLOTS)), _v60=0; _v60<_v59.length; _v60++) {
var $i = _v59[_v60];
put($r,plus($prefix,($str)($i)),($rect)($i));
}
}
for (var _v64=iter(["wave_panel","wave_text","time_text","hp_bg","hp_fill","hp_text","mat_icon","mat_text","lvl_text","xp_bg","xp_fill","kill_text","notice","btn_pause","stick_base","stick_knob"]), _v65=0; _v65<_v64.length; _v65++) {
var $k = _v64[_v65];
put($r,$k,at($H,$k));
}
put($r,"stick_hit",at($H,"stick_base"));
put($r,"hotbar_next",at($H,"hotbar_next"));
for (var _v66=iter(($range)(($L).HOTBAR_SLOTS)), _v67=0; _v67<_v66.length; _v67++) {
var $i = _v66[_v67];
var $x = plus(at($H,"hotbar_x"),times($i,at($H,"hotbar_step")));
var $y = at($H,"hotbar_y");
put($r,modulo("weapon_slot%d",$i),[$x,$y,at($H,"hotbar_size"),at($H,"hotbar_size")]);
put($r,modulo("weapon_ico%d",$i),[plus($x,4),plus($y,4),(at($H,"hotbar_size") - 8),(at($H,"hotbar_size") - 8)]);
put($r,modulo("weapon_lv%d",$i),[plus($x,2),(plus($y,at($H,"hotbar_size")) - 16),(at($H,"hotbar_size") - 7),14]);
}
for (var _v68=iter(($range)(($L).ENEMY_SLOTS)), _v69=0; _v69<_v68.length; _v69++) {
var $i = _v68[_v69];
put($r,modulo("enemy%d",$i),[0,0,32,32]);
}
for (var _v70=iter(($range)(($L).BULLET_SLOTS)), _v71=0; _v71<_v70.length; _v71++) {
var $i = _v70[_v71];
put($r,modulo("bullet%d",$i),[0,0,14,14]);
}
for (var _v72=iter(($range)(($L).GROUND_SLOTS)), _v73=0; _v73<_v72.length; _v73++) {
var $i = _v72[_v73];
put($r,modulo("ground%d",$i),[0,0,14,14]);
}
for (var _v74=iter(($range)(($L).DMG_SLOTS)), _v75=0; _v75<_v74.length; _v75++) {
var $i = _v74[_v75];
put($r,modulo("dmg%d",$i),[0,0,80,18]);
}
put($r,"menu_panel",($L).MENU_PANEL);
put($r,"menu_title",($L).MENU_TITLE);
put($r,"menu_hint",($L).MENU_HINT);
put($r,"menu_close",($L).MENU_CLOSE);
method($r,"update",($L).START_PICKER);
for (var _v79=iter(($range)(plus(($L).START_WEAPON_SLOTS,1))), _v80=0; _v80<_v79.length; _v80++) {
var $i = _v79[_v80];
for (var _v76=iter($START_CHOICES), _v77=0; _v77<_v76.length; _v77++) {
var _v78=_v76[_v77]; var $prefix = _v78[0]; var $rect = _v78[1];
put($r,plus($prefix,($str)($i)),($rect)($i));
}
}
for (var _v81=iter(($range)(($L).CHAR_GEAR_SLOTS)), _v82=0; _v82<_v81.length; _v82++) {
var $i = _v81[_v82];
put($r,modulo("start_gear_slot%d",$i),($L.start_gear_rect)($i));
put($r,modulo("start_gear_icon%d",$i),($L.start_gear_icon_rect)($i));
}
method($r,"update",($L).CHAR_PICKER);
for (var _v83=iter(($range)(($L).CHAR_SLOTS)), _v84=0; _v84<_v83.length; _v84++) {
var $i = _v83[_v84];
put($r,modulo("char_hit%d",$i),($L.char_slot_rect)($i));
put($r,modulo("char_icon%d",$i),($L.char_icon_rect)($i));
}
for (var _v85=iter(($range)(($L).CHAR_GEAR_SLOTS)), _v86=0; _v86<_v85.length; _v86++) {
var $i = _v85[_v86];
put($r,modulo("char_gear_hit%d",$i),($L.char_gear_rect)($i));
put($r,modulo("char_gear_icon%d",$i),($L.char_gear_icon_rect)($i));
}
method($r,"update",(function(){var out=[];for (var _v87=iter(($upgrade_view).ELEMENTS), _v88=0; _v88<_v87.length; _v88++) {
var $part = _v87[_v88];
out.push([($part).name,($part).rect]);
} return out;}()));
method($r,"update",(function(){var out=[];for (var _v89=iter(($prize_view).ELEMENTS), _v90=0; _v90<_v89.length; _v90++) {
var $part = _v89[_v90];
out.push([($part).name,($part).rect]);
} return out;}()));
method($r,"update",(function(){var out=[];for (var _v91=iter(($shop_view).ELEMENTS), _v92=0; _v92<_v91.length; _v92++) {
var $part = _v91[_v92];
out.push([($part).name,($part).rect]);
} return out;}()));
method($r,"update",(function(){var out=[];for (var _v93=iter(($pause_view).ELEMENTS), _v94=0; _v94<_v93.length; _v94++) {
var $part = _v93[_v94];
out.push([($part).name,($part).rect]);
} return out;}()));
put($r,"over_panel",($L).OVER_PANEL);
put($r,"over_title",($L).OVER_TITLE);
put($r,"over_info",($L).OVER_INFO);
put($r,"btn_endless",($L).BTN_ENDLESS);
put($r,"btn_prizes",($L).BTN_PRIZES);
put($r,"btn_again",($L).BTN_AGAIN);
put($r,"btn_quit",($L).BTN_QUIT);
var $text_buttons = plus(plus(($L).CHAR_BUTTONS,($L).START_BUTTONS),["btn_pause","menu_close","btn_again","btn_quit","btn_endless","btn_prizes"]);
for (var _v95=iter($text_buttons), _v96=0; _v96<_v95.length; _v96++) {
var $name = _v95[_v96];
put($r,plus($name,"_text"),invoke($L,"button_label_rect",[].concat(at($r,$name))));
}
for (var _v97=iter(($L).HOME_BUTTONS), _v98=0; _v98<_v97.length; _v98++) {
var $name = _v97[_v98];
put($r,plus($name,"_text"),($L.home_label_rect)($name));
}
return $r;
return null;
};
var $RECTS = ($_rects)();
var $FONT_BASE = ($dict)($SCALES);
method($FONT_BASE,"update",(function(){var out=[];for (var _v99=iter(($stick_layout).BUTTONS), _v100=0; _v100<_v99.length; _v100++) {
var $name = _v99[_v100];
out.push([plus($name,"_text"),1.35]);
} return out;}()));
method($FONT_BASE,"update",mapping([["stick_instruction",1.45],["stick_scale",1.35]]));
method($FONT_BASE,"update",(function(){var out=[];for (var _v103=iter([$shop_view,$upgrade_view,$pause_view,$prize_view]), _v104=0; _v104<_v103.length; _v104++) {
var $view = _v103[_v104];
for (var _v101=iter(($view).ELEMENTS), _v102=0; _v102<_v101.length; _v102++) {
var $part = _v101[_v102];
if(truth((equal(($part).kind,"label")))){out.push([($part).name,($part).scale]);}
}
} return out;}()));
var $survivor_main=pyClass($ScreenNode);
$survivor_main.prototype.__init__=function($namespace,$name,$param){
var $self=this;
($ScreenNode.__init__)($self,$namespace,$name,$param);
$self.ctrl = mapping([]);
$self.img = mapping([]);
$self.lbl = mapping([]);
$self.btn = mapping([]);
$self.vis = mapping([]);
$self.txt = mapping([]);
$self.spr = mapping([]);
$self.alpha = mapping([]);
$self.font = mapping([]);
$self.pos = mapping([]);
$self.design_rects = mapping([]);
$self.design_fonts = mapping([]);
$self.page = null;
$self.page_control = null;
$self.k = 1.0;
$self.ox = 0.0;
$self.oy = 0.0;
$self.screen_w = 960;
$self.screen_h = 540;
$self.game = ($E.Game)(($int)(($time.time)()));
$self.ground_slots = times([null],($L).GROUND_SLOTS);
$self.enemy_slots = times([null],($L).ENEMY_SLOTS);
$self.enemy_slot_frame = null;
$self.batch_visibility = false;
$self.visibility_dirty = false;
$self.catalog_category = 0;
$self.catalog_sort = 0;
$self.catalog_entries = [];
$self.catalog_page = 0;
$self.catalog_slot = 0;
$self.catalog_tier = 0;
$self.timer = null;
$self.running = false;
$self.frame = 0;
$self.last_t = ($CLOCK)();
$self.motion_history = ($deque)();
$self.display_camera = null;
$self.last_draw = null;
$self.last_render_event = null;
$self.target_fps = 120;
$self.sound_volume = at($VOLUMES,0);
$self.sound_player = null;
$self.machine = ($prize_view.Machine)($self,function(){

return (($clientApi.GetSystem)($MOD,$CLIENT_SYS)).game_config;
return null;
},$_dbg);
$self.next_draw = null;
$self.measured_fps = null;
$self.frame_gaps = ($deque)();
$self.sample_start = null;
$self.sample_frames = 0;
$self.hud_t = 0.0;
$self.char_page = 0;
$self.char_gear_page = 0;
$self.char_gear_options = [];
$self.gear_hold = null;
$self.wep_page = 0;
$self.wep_index = 0;
$self.start_picks = [];
$self.difficulty = 1;
$self.sel_char = null;
$self.fusion_members = [];
$self.profile = ($progression.Profile)();
$self.run_unlocks = [];
$self.paused = false;
$self.pause_mode = null;
$self.pause_hold = null;
$self.damage_numbers = true;
$self.item_page = 0;
$self.shop_weapon_page = 0;
$self.shop_selected_weapon = null;
$self.shop_secondary = false;
var _v105=null; $self.shop_group = _v105; $self.pause_group = _v105;
$self.move_x = 0.0;
$self.move_y = 0.0;
$self.stick_active = false;
$self.stick_layout = ($stick_layout).DEFAULT;
$self.stick_draft = null;
$self.stick_vec = [0.0,0.0];
$self.mouse_input = null;
$self.stick_touch_moved = false;
$self.stick_sampled = false;
$self.stick_pending = null;
$self.last_click = 0.0;
$self.enemy_tex = mapping([]);
$self.col = mapping([]);
$self.msg = "";
$self.msg_t = 0.0;
return null;
};
$survivor_main.prototype.Create=function(){
var $self=this;
($_dbg)("Create");
try{
var $saved = (($factory.CreateConfigClient)($levelId).GetConfigData)(($stick_layout).CONFIG,true);
$self.stick_layout = ($stick_layout.load)($saved);
} catch($e){
($_dbg)(modulo("read joystick: %s",$e));
}
try{
var $saved = (($factory.CreateConfigClient)($levelId).GetConfigData)($FRAME_CONFIG,true);
if(truth((function(v){return truth(v)?(contains([60,120],method($saved,"get","fps"))):v;})(($isinstance)($saved,$dict)))){
$self.target_fps = at($saved,"fps");
}
} catch($e){
($_dbg)(modulo("read frame setting: %s",$e));
}
try{
var $saved = (($factory.CreateConfigClient)($levelId).GetConfigData)($SOUND_CONFIG,true);
if(truth((function(v){return truth(v)?(contains($VOLUMES,method($saved,"get","volume"))):v;})(($isinstance)($saved,$dict)))){
$self.sound_volume = at($saved,"volume");
}
} catch($e){
($_dbg)(modulo("read volume: %s",$e));
}
try{
$self.sound_player = ($sound.SoundPlayer)(($factory.CreateCustomAudio)($levelId),($clientApi.GetLocalPlayerId)(),$_dbg);
} catch($e){
($_dbg)(modulo("create audio: %s",$e));
}
var $base_names = plus($HUD_NAMES,$MENU_COMMON);
($self._collect)($base_names,"/root/");
($self._layout)();
($self._bind)($base_names);
try{
if(truth((equal(($clientApi.GetPlatform)(),0)))){
$self.mouse_input = ($factory.CreateActorMotion)(($clientApi.GetLocalPlayerId)());
}
} catch(_error){

}
($self._bind_stick)();
($self._hide_vanilla_hud)(true);
var $system = ($clientApi.GetSystem)($MOD,$CLIENT_SYS);
if(truth((function(v){return truth(v)?($hasattr)($system,"character_profile"):v;})(($system !== null)))){
$self.profile = ($system).character_profile;
}
($self._reset_game)("home");
($self._sync_page)();
var $system = ($clientApi.GetSystem)($MOD,$CLIENT_SYS);
if(truth(($system !== null))){
$system.game_screen = $self;
(($self).machine.sync)();
}
($_dbg)(modulo("Create done controls=%d",($len)(($self).ctrl)));
return null;
};
$survivor_main.prototype._show_static_hud=function($visible){
var $self=this;
for (var _v106=iter(["wave_text","time_text","hp_bg","hp_fill","hp_text","mat_text","lvl_text","kill_text","notice","wave_panel","mat_icon","xp_bg","xp_fill","stick_base","stick_knob","stick_hit","btn_pause","btn_pause_text"]), _v107=0; _v107<_v106.length; _v107++) {
var $name = _v106[_v107];
($self._vis)($name,$visible);
}
($self._vis)("floor",true);
for (var _v108=iter(($range)(($L).HOTBAR_SLOTS)), _v109=0; _v109<_v108.length; _v109++) {
var $i = _v108[_v109];
($self._vis)(modulo("weapon_slot%d",$i),$visible);
if(truth((!truth($visible)))){
($self._vis)(modulo("weapon_ico%d",$i),false);
($self._vis)(modulo("weapon_lv%d",$i),false);
}
}
return null;
};
$survivor_main.prototype.Destroy=function(){
var $self=this;
($self._checkpoint)();
$self.running = false;
($self._stop_timer)();
($self._hide_vanilla_hud)(false);
try{
var $system = ($clientApi.GetSystem)($MOD,$CLIENT_SYS);
if(truth($system)){
if(truth((($system).game_screen === $self))){
$system.game_screen = null;
}
($system.on_game_closed)();
}
} catch($e){
($_dbg)(modulo("close notify fail %s",$e));
}
return null;
};
$survivor_main.prototype._hide_vanilla_hud=function($hide){
var $self=this;
for (var _v110=iter(["HideCrossHairGUI","HideSlotBarGui"]), _v111=0; _v111<_v110.length; _v111++) {
var $fn = _v110[_v111];
try{
(($getattr)($clientApi,$fn))($hide);
} catch(_error){

}
}
return null;
};
$survivor_main.prototype._collect=function($names,$parent_path){
var $self=this;
for (var _v112=iter($names), _v113=0; _v113<_v112.length; _v113++) {
var $name = _v112[_v113];
try{
var $c = ($self.GetBaseUIControl)(plus($parent_path,method($CHAR_CHILD_PATHS,"get",$name,$name)));
} catch(_error){
var $c = null;
}
if(truth(($c === null))){
continue;
}
put(($self).ctrl,$name,$c);
try{
var $i = ($c.asImage)();
if(truth(($i !== null))){
put(($self).img,$name,$i);
}
} catch(_error){

}
try{
var $l = ($c.asLabel)();
if(truth(($l !== null))){
put(($self).lbl,$name,$l);
}
} catch(_error){

}
try{
var $b = ($c.asButton)();
if(truth(($b !== null))){
put(($self).btn,$name,$b);
}
} catch(_error){

}
}
($_dbg)(modulo("controls=%d img=%d lbl=%d btn=%d",[($len)(($self).ctrl),($len)(($self).img),($len)(($self).lbl),($len)(($self).btn)]));
return null;
};
$survivor_main.prototype._wanted_page=function(){
var $self=this;
if(truth(($self).paused)){
if(truth((equal(($self).pause_mode,"stick_editor")))){
return "stick_editor";
}
return (truth((equal(($self).pause_mode,"catalog")))?"catalog_page":"pause_page");
}
return at($PAGE_BY_STATE,(($self).game).state);
return null;
};
$survivor_main.prototype._sync_page=function(){
var $self=this;
var $page = ($self._wanted_page)();
if(truth((equal($page,($self).page)))){
return null;
}
var $previous = ($self).page;
($self._checkpoint)();
if(truth((equal($previous,"shop_page")))){
$self.shop_selected_weapon = null;
$self.shop_group = null;
}
method(($self).motion_history,"clear");
$self.last_draw = null;
$self.last_render_event = null;
$self.next_draw = null;
$self.sample_start = null;
if(truth((equal($previous,"world_page")))){
if(truth((!truth(($self).paused)))){
$self.display_camera = null;
}
$self.ground_slots = times([null],($L).GROUND_SLOTS);
$self.enemy_slots = times([null],($L).ENEMY_SLOTS);
$self.enemy_slot_frame = null;
}
if(truth((equal($page,"world_page")))){
method(($self).frame_gaps,"clear");
$self.measured_fps = null;
}
if(truth((equal($previous,"character_page")))){
($self._clear_gear_hold)();
}
if(truth((equal($previous,"pause_page")))){
($self._clear_pause_hold)();
}
if(truth((($self).page_control !== null))){
if(truth((!truth(($self.RemoveChildControl)(($self).page_control))))){
throw ($RuntimeError)(plus("could not remove UI page ",$previous));
}
for (var _v116=iter(at($PAGE_NAMES,$previous)), _v117=0; _v117<_v116.length; _v117++) {
var $name = _v116[_v117];
for (var _v114=iter([($self).ctrl,($self).img,($self).lbl,($self).btn,($self).vis,($self).txt,($self).spr,($self).font,($self).pos,($self).col,($self).alpha,($self).design_rects,($self).design_fonts]), _v115=0; _v115<_v114.length; _v115++) {
var $cache = _v114[_v115];
method($cache,"pop",$name,null);
}
}
}
$self.page = null;
$self.page_control = null;
var $parent = ($self.GetBaseUIControl)("/root");
if(truth(($parent === null))){
throw ($RuntimeError)("survivor UI root missing");
}
var $control = ($self.CreateChildControl)(plus("survivor_main.",$page),$page,$parent,false);
if(truth(($control === null))){
throw ($RuntimeError)(plus("could not create UI page ",$page));
}
$self.page_control = $control;
$self.page = $page;
($self.UpdateScreen)(true);
var $names = at($PAGE_NAMES,$page);
($self._collect)($names,plus(plus("/root/",$page),"/"));
($self._layout)();
($self._bind)($names);
if(truth((equal($page,"character_page")))){
for (var _v118=iter(($range)(($L).CHAR_GEAR_SLOTS)), _v119=0; _v119<_v118.length; _v119++) {
var $i = _v118[_v119];
($self._bind_gear_slot)($i);
}
} else {
if(truth((equal($page,"pause_page")))){
for (var _v120=iter(["weapon","item"]), _v121=0; _v121<_v120.length; _v121++) {
var $stem = _v120[_v121];
($self._bind_pause_inventory)($stem);
}
}
}
($self._on_state_change)();
($_dbg)(modulo("page %s mounted",$page));
return null;
};
$survivor_main.prototype._layout=(function(_d0){return function($force){
var $self=this;
if ($force === undefined) $force = _d0;
try{
var _v122=(($factory.CreateGame)($levelId).GetScreenSize)(); var $w = _v122[0]; var $h = _v122[1];
var $size = [($int)($w),($int)($h)];
} catch(_error){
var $size = [($self).screen_w,($self).screen_h];
}
if(truth((compare(($min)($size),0) <= 0))){
var $size = [($self).screen_w,($self).screen_h];
}
if(truth((!truth($force)))){
if(truth((equal($size,[($self).screen_w,($self).screen_h])))){
return false;
}
($self._clear_gear_hold)();
($self._clear_pause_hold)();
if(truth(($self).stick_active)){
($self._stick_up)();
}
}
var _v123=$size; $self.screen_w = _v123[0]; $self.screen_h = _v123[1];
var $k = ($min)((($self).screen_w / ($float)(($L).DESIGN_W)),(($self).screen_h / ($float)(($L).DESIGN_H)));
$self.k = $k;
$self.ox = ((($self).screen_w - times(($L).DESIGN_W,$k)) / 2.0);
$self.oy = ((($self).screen_h - times(($L).DESIGN_H,$k)) / 2.0);
for (var _v128=iter(($self).ctrl), _v129=0; _v129<_v128.length; _v129++) {
var $name = _v128[_v129];
var $rect = method(($self).design_rects,"get",$name,method($RECTS,"get",$name));
if(truth((!truth($rect)))){
continue;
}
var _v124=$rect; var $x = _v124[0]; var $y = _v124[1]; var $w2 = _v124[2]; var $h2 = _v124[3];
if(truth((equal($name,"home_scene")))){
var _v125=at($RECTS,$name); var $x = _v125[0]; var $y = _v125[1]; var $w2 = _v125[2]; var $h2 = _v125[3];
var $cover = (($max)((($self).screen_w / ($float)($w2)),(($self).screen_h / ($float)($h2))) / $k);
var _v126=[times($w2,$cover),times($h2,$cover)]; var $w2 = _v126[0]; var $h2 = _v126[1];
var _v127=[((($L).DESIGN_W - $w2) / 2.0),((($L).DESIGN_H - $h2) / 2.0)]; var $x = _v127[0]; var $y = _v127[1];
}
($self._move)($name,$x,$y,$w2,$h2,true);
}
for (var _v130=iter(($self).lbl), _v131=0; _v131<_v130.length; _v131++) {
var $name = _v130[_v131];
if(truth((contains($FONT_BASE,$name)))){
($self._font)($name,method(($self).design_fonts,"get",$name,at($FONT_BASE,$name)));
}
}
($self._place_stick)();
($_dbg)(modulo("layout %dx%d k=%.3f",[($self).screen_w,($self).screen_h,$k]));
return true;
return null;
};})(true);
$survivor_main.prototype._font=function($name,$base){
var $self=this;
var $lbl = method(($self).lbl,"get",$name);
if(truth(($lbl === null))){
return null;
}
put(($self).design_fonts,$name,$base);
var $val = times($base,($self).k);
if(truth((equal(method(($self).font,"get",$name),$val)))){
return null;
}
try{
($lbl.SetTextFontSize)($val);
put(($self).font,$name,$val);
} catch(_error){

}
return null;
};
$survivor_main.prototype._move=(function(_d0){return function($name,$x,$y,$w,$h,$force){
var $self=this;
if ($force === undefined) $force = _d0;
var $c = method(($self).ctrl,"get",$name);
if(truth(($c === null))){
return null;
}
put(($self).design_rects,$name,[$x,$y,$w,$h]);
var $k = ($self).k;
var $sx = plus(($self).ox,times($x,$k));
var $sy = plus(($self).oy,times($y,$k));
var $sw = ($max)(1.0,times($w,$k));
var $sh = ($max)(1.0,times($h,$k));
var $pos = [$sx,$sy];
var $size = (truth((contains($FONT_BASE,$name)))?[($int)(($math.ceil)($sw)),($int)(($math.ceil)($sh))]:[($int)($sw),($int)($sh)]);
var _v132=method(($self).pos,"get",$name,[null,null]); var $previous_pos = _v132[0]; var $previous_size = _v132[1];
if(truth((function(v){return truth(v)?v:(!equal($previous_pos,$pos));})($force))){
try{
($c.SetPosition)($pos);
} catch(_error){

}
}
if(truth((function(v){return truth(v)?v:(!equal($previous_size,$size));})($force))){
try{
($c.SetSize)($size,(contains(($self).btn,$name)));
} catch(_error){

}
}
put(($self).pos,$name,[$pos,$size]);
return null;
};})(false);
$survivor_main.prototype._vis=function($name,$on){
var $self=this;
var $on = ($bool)($on);
if(truth((equal(method(($self).vis,"get",$name),$on)))){
return null;
}
var $c = method(($self).ctrl,"get",$name);
if(truth(($c === null))){
return null;
}
try{
($c.SetVisible)($on,(!truth(($self).batch_visibility)));
put(($self).vis,$name,$on);
if(truth(($self).batch_visibility)){
$self.visibility_dirty = true;
}
} catch(_error){

}
return null;
};
$survivor_main.prototype._text=function($name,$s){
var $self=this;
if(truth((equal(method(($self).txt,"get",$name),$s)))){
return null;
}
var $lbl = method(($self).lbl,"get",$name);
if(truth(($lbl === null))){
return null;
}
try{
($lbl.SetText)(method($s,"replace","%","\uff05"));
put(($self).txt,$name,$s);
} catch(_error){

}
return null;
};
$survivor_main.prototype._sprite=function($name,$path){
var $self=this;
if(truth((equal(method(($self).spr,"get",$name),$path)))){
return null;
}
var $img = method(($self).img,"get",$name);
if(truth(($img === null))){
return null;
}
try{
($img.SetSprite)($path);
put(($self).spr,$name,$path);
} catch(_error){

}
return null;
};
$survivor_main.prototype._color=(function(_d0){return function($name,$rgba,$key){
var $self=this;
if ($key === undefined) $key = _d0;
var $cache_key = [$name,(truth(($key !== null))?$key:$rgba)];
if(truth((equal(method(($self).col,"get",$name),at($cache_key,1))))){
return null;
}
var $img = method(($self).img,"get",$name);
if(truth(($img === null))){
return null;
}
try{
($img.SetSpriteColor)(slicePy($rgba,null,3,null));
put(($self).col,$name,at($cache_key,1));
} catch(_error){

}
return null;
};})(null);
$survivor_main.prototype._alpha=function($name,$a){
var $self=this;
var $img = method(($self).img,"get",$name);
if(truth((function(v){return truth(v)?v:(equal(method(($self).alpha,"get",$name),$a));})(($img === null)))){
return null;
}
try{
($img.SetAlpha)($a);
put(($self).alpha,$name,$a);
} catch(_error){

}
return null;
};
$survivor_main.prototype._bind=function($names){
var $self=this;
var $defs = [];
if(truth((contains($names,"draw_back")))){
for (var _v133=iter(($range)(($len)(($rewards).TICKETS))), _v134=0; _v134<_v133.length; _v134++) {
var $i = _v133[_v134];
method($defs,"append",[modulo("draw_ticket%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return (($self).machine.select)($idx);
return null;
};})($i)]);
}
for (var _v135=iter(($range)(($len)(at(($rewards).POOLS,0)))), _v136=0; _v136<_v135.length; _v136++) {
var $i = _v135[_v136];
method($defs,"append",[modulo("draw_pack%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return (($self).machine.claim)(at(at(at(($rewards).POOLS,(($self).machine).tier),$idx),0));
return null;
};})($i)]);
}
method($defs,"extend",[["draw_back",attr(($self).machine,"back")],["draw_one",function(){

return (($self).machine.draw)(1);
return null;
}],["draw_ten",function(){

return (($self).machine.draw)(10);
return null;
}]]);
}
for (var _v137=iter(($range)(plus(($L).START_WEAPON_SLOTS,1))), _v138=0; _v138<_v137.length; _v138++) {
var $i = _v137[_v138];
method($defs,"append",[modulo("start_choice_hit%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._pick_start_weapon)($idx);
return null;
};})($i)]);
}
for (var _v139=iter(($range)(($L).CHAR_SLOTS)), _v140=0; _v140<_v139.length; _v140++) {
var $i = _v139[_v140];
method($defs,"append",[modulo("char_hit%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._pick_char)($idx);
return null;
};})($i)]);
}
var $defs = plus($defs,[["stick_smaller",function(){

return ($self._resize_stick)(-10);
return null;
}],["stick_larger",function(){

return ($self._resize_stick)(10);
return null;
}],["stick_reset",attr($self,"_reset_stick_layout")],["stick_cancel",function(){

return ($self._finish_stick_editor)(false);
return null;
}],["stick_save",function(){

return ($self._finish_stick_editor)(true);
return null;
}],["home_play",attr($self,"_enter_character_picker")],["home_catalog",attr($self,"_open_catalog")],["home_prizes",attr(($self).machine,"open")],["btn_prizes",attr(($self).machine,"open")],["home_exit",attr($self,"_quit")],["home_fps",attr($self,"_toggle_framerate")],["catalog_back",attr($self,"_close_catalog")],["catalog_sort",attr($self,"_sort_catalog")],["catalog_prev",function(){

return ($self._catalog_flip)(-1);
return null;
}],["catalog_next",function(){

return ($self._catalog_flip)(1);
return null;
}],["catalog_tier",attr($self,"_catalog_cycle_tier")],["menu_close",attr($self,"_menu_close")],["start_back",attr($self,"_menu_close")],["start_prev",function(){

return ($self._page)(-1);
return null;
}],["start_next",function(){

return ($self._page)(1);
return null;
}],["start_confirm",attr($self,"_start_with_weapon")],["char_back",attr($self,"_menu_close")],["char_confirm",attr($self,"_confirm_char")],["char_fuse",function(){

return ($self._change_fusion_member)(1);
return null;
}],["char_remove",function(){

return ($self._change_fusion_member)(-1);
return null;
}],["char_prev",function(){

return ($self._page)(-1);
return null;
}],["char_next",function(){

return ($self._page)(1);
return null;
}],["char_diff_minus",function(){

return ($self._diff)(-1);
return null;
}],["char_diff_plus",function(){

return ($self._diff)(1);
return null;
}],["char_gear_prev",function(){

return ($self._gear_page)(-1);
return null;
}],["char_gear_next",function(){

return ($self._gear_page)(1);
return null;
}]]);
if(truth((contains($names,"catalog_back")))){
for (var _v141=iter(($enumerate)(($L).CATALOG_TABS)), _v142=0; _v142<_v141.length; _v142++) {
var _v143=_v141[_v142]; var $i = _v143[0]; var $name = _v143[1];
method($defs,"append",[$name,(function(_d0){return function($index){
if ($index === undefined) $index = _d0;
return ($self._change_catalog_category)($index);
return null;
};})($i)]);
}
for (var _v144=iter(($range)(($L).CATALOG_SLOTS)), _v145=0; _v145<_v144.length; _v145++) {
var $i = _v144[_v145];
method($defs,"append",[modulo("catalog_slot%d",$i),(function(_d0){return function($index){
if ($index === undefined) $index = _d0;
return ($self._pick_catalog_slot)($index);
return null;
};})($i)]);
}
}
for (var _v146=iter(($range)(4)), _v147=0; _v147<_v146.length; _v147++) {
var $i = _v146[_v147];
method($defs,"append",[modulo("up_hit%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._click_upgrade)($idx);
return null;
};})($i)]);
}
for (var _v148=iter(($range)(4)), _v149=0; _v149<_v148.length; _v149++) {
var $i = _v148[_v149];
method($defs,"append",[modulo("shop_hit%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._click_shop)($idx);
return null;
};})($i)]);
method($defs,"append",[modulo("shop_lock%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._click_lock)($idx);
return null;
};})($i)]);
}
for (var _v150=iter(($range)(($shop_view).WEAPON_SLOTS)), _v151=0; _v151<_v150.length; _v151++) {
var $i = _v150[_v151];
method($defs,"append",[modulo("shop_whit%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._select_shop_weapon)($idx);
return null;
};})($i)]);
}
var $defs = plus($defs,[["hotbar_next",attr($self,"_next_hotbar_page")],["btn_reroll",attr($self,"_click_reroll")],["btn_go",attr($self,"_click_go")],["shop_primary",function(){

return ($self._shop_tab)(false);
return null;
}],["shop_secondary",function(){

return ($self._shop_tab)(true);
return null;
}],["shop_sets",attr($self,"_toggle_shop_sets")],["shop_items_page",function(){

return ($self._shop_inventory_page)(false);
return null;
}],["shop_weapons_page",function(){

return ($self._shop_inventory_page)(true);
return null;
}],["shop_merge",attr($self,"_merge_shop_weapon")],["shop_sell",attr($self,"_sell_shop_weapon")],["pause_primary",function(){

return ($self._pause_tab)(false);
return null;
}],["pause_secondary",function(){

return ($self._pause_tab)(true);
return null;
}],["pause_sets",attr($self,"_toggle_pause_sets")],["pause_sort",attr($self,"_pause_sort")],["pause_item_page",function(){

return ($self._pause_flip)(false);
return null;
}],["pause_weapon_page",function(){

return ($self._pause_flip)(true);
return null;
}],["btn_endless",attr($self,"_enter_endless")],["btn_again",attr($self,"_restart")],["btn_quit",attr($self,"_return_home")],["btn_pause",attr($self,"_toggle_pause")]]);
for (var _v152=iter(($range)(($len)(($pause_view).ACTIONS))), _v153=0; _v153<_v152.length; _v153++) {
var $i = _v152[_v153];
method($defs,"append",[modulo("pause_action%d",$i),(function(_d0){return function($idx){
if ($idx === undefined) $idx = _d0;
return ($self._pause_action)($idx);
return null;
};})($i)]);
}
for (var _v154=iter($defs), _v155=0; _v155<_v154.length; _v155++) {
var _v156=_v154[_v155]; var $name = _v156[0]; var $fn = _v156[1];
if(truth((!contains($names,$name)))){
continue;
}
var $b = method(($self).btn,"get",$name);
if(truth(($b === null))){
continue;
}
try{
($b.AddTouchEventParams)(mapping([["isSwallow",true]]));
} catch(_error){

}
try{
($b.SetButtonTouchUpCallback)(($self._wrap)($name,$fn));
} catch($e){
($_dbg)(modulo("bind %s fail %s",[$name,$e]));
}
}
return null;
};
$survivor_main.prototype._wrap=function($name,$fn){
var $self=this;
var $cb=function($args){

var $now = ($time.time)();
if(truth((compare(($now - ($self).last_click),0.18) < 0))){
return null;
}
$self.last_click = $now;
try{
($fn)();
} catch($e){
($_dbg)(modulo("click %s err %s",[$name,$e]));
}
return null;
};
return $cb;
return null;
};
$survivor_main.prototype._bind_gear_slot=function($idx){
var $self=this;
($self._bind_hold)(modulo("char_gear_hit%d",$idx),function($args){

return ($self._gear_down)($idx);
return null;
},function($args){

return ($self._gear_up)($idx);
return null;
},function($args){

return ($self._gear_move)($idx,$args);
return null;
});
return null;
};
$survivor_main.prototype._bind_hold=function($name,$down,$release,$move){
var $self=this;
var $button = method(($self).btn,"get",$name);
if(truth(($button === null))){
return null;
}
($button.AddTouchEventParams)(mapping([["isSwallow",true]]));
($button.SetButtonTouchDownCallback)($down);
($button.SetButtonTouchUpCallback)($release);
for (var _v157=iter([["SetButtonTouchCancelCallback",$release],["SetButtonScreenExitCallback",$release],["SetButtonTouchMoveCallback",$move]]), _v158=0; _v158<_v157.length; _v158++) {
var _v159=_v157[_v158]; var $method = _v159[0]; var $callback = _v159[1];
try{
(($getattr)($button,$method))($callback);
} catch($e){
($_dbg)(modulo("hold %s %s fail %s",[$name,$method,$e]));
}
}
return null;
};
$survivor_main.prototype._bind_pause_inventory=function($stem){
var $self=this;
var $down=function($args){

($self._clear_pause_hold)();
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(($self).pause_mode === null):v;})((equal(($self).page,"pause_page"))):v;})(($self).paused))){
var $slot = ($self._pause_slot_at)($stem,$args);
if(truth(($slot !== null))){
$self.pause_hold = [$stem,$slot,($CLOCK)()];
}
}
return null;
};
var $release=function($args){

if(truth((function(v){return truth(v)?(equal(at(($self).pause_hold,0),$stem)):v;})(($self).pause_hold))){
($self._clear_pause_hold)();
}
return null;
};
var $move=function($args){

if(truth((function(v){return truth(v)?(equal(at(($self).pause_hold,0),$stem)):v;})(($self).pause_hold))){
if(truth((!equal(($self._pause_slot_at)($stem,$args),at(($self).pause_hold,1))))){
($self._clear_pause_hold)();
}
}
return null;
};
($self._bind_hold)(plus(plus("pause_",$stem),"_hold"),$down,$release,$move);
return null;
};
$survivor_main.prototype._pause_slot_at=function($stem,$args){
var $self=this;
var $point = ($self._stick_pos)($args);
if(truth(($point === null))){
return null;
}
var _v160=$point; var $x = _v160[0]; var $y = _v160[1];
var $count = (truth((equal($stem,"weapon")))?($pause_view).WEAPONS:($pause_view).ITEMS);
for (var _v164=iter(($range)($count)), _v165=0; _v165<_v164.length; _v165++) {
var $i = _v164[_v165];
var $slot = modulo("pause_%s_slot%d",[$stem,$i]);
if(truth(method(($self).vis,"get",$slot))){
var _v161=at(($self).pos,$slot); var _v162=_v161[0]; var $left = _v162[0]; var $top = _v162[1]; var _v163=_v161[1]; var $w = _v163[0]; var $h = _v163[1];
if(truth((function(v){return truth(v)?(compare($top,$y) <= 0 && compare($y,plus($top,$h)) < 0):v;})((compare($left,$x) <= 0 && compare($x,plus($left,$w)) < 0)))){
return $i;
}
}
}
return null;
return null;
};
$survivor_main.prototype._clear_pause_hold=function(){
var $self=this;
$self.pause_hold = null;
for (var _v166=iter(($pause_view).TIP), _v167=0; _v167<_v166.length; _v167++) {
var $name = _v166[_v167];
($self._vis)($name,false);
}
return null;
};
$survivor_main.prototype._update_pause_hold=function(){
var $self=this;
if(truth((function(v){return truth(v)?v:method(($self).vis,"get","pause_tip");})((($self).pause_hold === null)))){
return null;
}
var _v168=($self).pause_hold; var $stem = _v168[0]; var $slot = _v168[1]; var $start = _v168[2];
if(truth((compare((($CLOCK)() - $start),($L).CHAR_GEAR_HOLD_SECONDS) < 0))){
return null;
}
var $start_index = (truth((equal($stem,"weapon")))?times(($self).pause_weapon_page,($pause_view).WEAPONS):times(($self).pause_item_page,($pause_view).ITEMS));
var $entries = ($pause_view.inventory)(($self).game,$stem,($self).pause_rarity);
var $info = ($pause_view.equipment_detail)(($self).game,$stem,at($entries,plus($start_index,$slot)));
($self._sprite)("pause_tip_icon",attr($info,"icon"));
($self._text)("pause_tip_name",($info).name);
($self._text)("pause_tip_meta",plus("\u00a7a",($info).meta));
($self._text)("pause_tip_body",method(($info).info,"replace","%","\uff05"));
($self._text)("pause_tip_price",plus("\u00a77",($info).price));
for (var _v169=iter(($pause_view).TIP), _v170=0; _v170<_v169.length; _v170++) {
var $name = _v169[_v170];
($self._vis)($name,true);
}
($_dbg)(modulo("pause detail %s slot %d",[$stem,plus($start_index,$slot)]));
return null;
};
$survivor_main.prototype._gear_down=function($idx){
var $self=this;
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare($idx,($len)(($self).char_gear_options)) < 0):v;})((!truth(($self).paused))):v;})((equal((($self).game).state,"char"))))){
($self._clear_gear_hold)();
$self.gear_hold = [$idx,($time.time)()];
}
return null;
};
$survivor_main.prototype._gear_up=function($idx){
var $self=this;
if(truth((function(v){return truth(v)?(equal(at(($self).gear_hold,0),$idx)):v;})((($self).gear_hold !== null)))){
($self._clear_gear_hold)();
}
return null;
};
$survivor_main.prototype._gear_move=function($idx,$args){
var $self=this;
var _v171=[method($args,"get","TouchPosX"),method($args,"get","TouchPosY")]; var $x = _v171[0]; var $y = _v171[1];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(!equal(at(($self).gear_hold,0),$idx));})((($self).gear_hold === null));})(($y === null));})(($x === null)))){
return null;
}
var _v172=at(($self).pos,modulo("char_gear_hit%d",$idx)); var _v173=_v172[0]; var $left = _v173[0]; var $top = _v173[1]; var _v174=_v172[1]; var $width = _v174[0]; var $height = _v174[1];
if(truth((!truth((function(v){return truth(v)?(compare($top,$y) <= 0 && compare($y,plus($top,$height)) < 0):v;})((compare($left,$x) <= 0 && compare($x,plus($left,$width)) < 0)))))){
($self._clear_gear_hold)();
}
return null;
};
$survivor_main.prototype._clear_gear_hold=function(){
var $self=this;
$self.gear_hold = null;
for (var _v175=iter(($L).CHAR_GEAR_TIP), _v176=0; _v176<_v175.length; _v176++) {
var $name = _v175[_v176];
($self._vis)($name,false);
}
return null;
};
$survivor_main.prototype._update_gear_hold=function(){
var $self=this;
if(truth((function(v){return truth(v)?v:method(($self).vis,"get","char_gear_tip");})((($self).gear_hold === null)))){
return null;
}
var _v177=($self).gear_hold; var $idx = _v177[0]; var $down_at = _v177[1];
if(truth((compare((($time.time)() - $down_at),($L).CHAR_GEAR_HOLD_SECONDS) >= 0))){
var _v178=($E.starting_gear_details)(at(($self).char_gear_options,$idx)); var $name = _v178[0]; var $_ = _v178[1]; var $details = _v178[2];
($self._text)("char_gear_tip_title",$name);
($self._text)("char_gear_tip_body",$details);
for (var _v179=iter(($L).CHAR_GEAR_TIP), _v180=0; _v180<_v179.length; _v180++) {
var $control = _v179[_v180];
($self._vis)($control,true);
}
}
return null;
};
$survivor_main.prototype._bind_stick=function(){
var $self=this;
var $b = method(($self).btn,"get","stick_hit");
if(truth(($b === null))){
return null;
}
try{
($b.AddTouchEventParams)(mapping([["isSwallow",true]]));
} catch(_error){

}
for (var _v181=iter([["SetButtonTouchDownCallback",attr($self,"_stick_down")],["SetButtonTouchMoveCallback",attr($self,"_stick_move")],["SetButtonTouchUpCallback",attr($self,"_stick_release")],["SetButtonTouchCancelCallback",attr($self,"_stick_up")],["SetButtonScreenExitCallback",attr($self,"_stick_up")]]), _v182=0; _v182<_v181.length; _v182++) {
var _v183=_v181[_v182]; var $method = _v183[0]; var $cb = _v183[1];
try{
(($getattr)($b,$method))($cb);
} catch($e){
($_dbg)(modulo("stick %s fail %s",[$method,$e]));
}
}
return null;
};
$survivor_main.prototype._stick_pos=function($args){
var $self=this;
var $tx = method($args,"get","TouchPosX");
var $ty = method($args,"get","TouchPosY");
if(truth((function(v){return truth(v)?v:($ty === null);})(($tx === null)))){
return null;
}
return [$tx,$ty];
return null;
};
$survivor_main.prototype._stick_down=function($args){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?(($self).stick_draft === null):v;})(($self).paused);})((!equal((($self).game).state,"wave")));})(($self).stick_active))){
return null;
}
var $p = ($self._stick_pos)($args);
if(truth(($p === null))){
return null;
}
$self.stick_active = true;
$self.stick_touch_moved = false;
$self.stick_sampled = false;
$self.stick_pending = null;
invoke($self,"_track_stick",[].concat($p));
return null;
};
$survivor_main.prototype._stick_move=function($args){
var $self=this;
if(truth((!truth(($self).stick_active)))){
return null;
}
var $p = ($self._stick_pos)($args);
if(truth($p)){
$self.stick_touch_moved = true;
invoke($self,"_track_stick",[].concat($p));
}
return null;
};
$survivor_main.prototype._update_mouse_stick=function(){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(($self).mouse_input === null);})(($self).stick_touch_moved);})((!truth(($self).stick_active))))){
return null;
}
try{
var $mouse = (($self).mouse_input.GetMousePosition)();
} catch(_error){
return null;
}
if(truth(($mouse !== null))){
invoke($self,"_track_stick",[].concat($mouse));
}
return null;
};
$survivor_main.prototype._stick_direction=function($tx,$ty){
var $self=this;
var _v184=($self).stick_layout; var $x = _v184[0]; var $y = _v184[1]; var $percent = _v184[2];
var _v185=[plus(times($x,($self).k),($self).ox),plus(times($y,($self).k),($self).oy)]; var $cx = _v185[0]; var $cy = _v185[1];
var $dx = ($tx - $cx);
var $dy = ($ty - $cy);
var $dist = ($math.hypot)($dx,$dy);
var $scale = (times(($self).k,$percent) / 100.0);
var $rng = times(42.0,$scale);
if(truth((compare($dist,times(6,$scale)) < 0))){
return [0.0,0.0];
}
var $s = ($min)(1.0,($dist / ($max)(1.0,$rng)));
return [times(($dx / $dist),$s),times(($dy / $dist),$s)];
return null;
};
$survivor_main.prototype._track_stick=function($tx,$ty){
var $self=this;
if(truth((($self).stick_draft !== null))){
$self.stick_draft = ($stick_layout.placement)((($tx - ($self).ox) / ($self).k),(($ty - ($self).oy) / ($self).k),at(($self).stick_draft,2));
($self._place_stick)();
} else {
$self.stick_vec = ($self._stick_direction)($tx,$ty);
($self._draw_stick)();
}
return null;
};
$survivor_main.prototype._place_stick=function(){
var $self=this;
var _v186=(function(v){return truth(v)?v:($self).stick_layout;})(($self).stick_draft); var $x = _v186[0]; var $y = _v186[1]; var $percent = _v186[2];
var $size = (times(at(at(($L).HUD,"stick_base"),2),$percent) / 100.0);
var _v187=[($x - ($size / 2)),($y - ($size / 2))]; var $left = _v187[0]; var $top = _v187[1];
($self._move)("stick_base",$left,$top,$size,$size);
if(truth((($self).stick_draft === null))){
($self._move)("stick_hit",($left - 12),($top - 12),plus($size,24),plus($size,24));
} else {
($self._move)("stick_hit",0,($stick_layout).EDITOR_TOP,($L).DESIGN_W,(($L).DESIGN_H - ($stick_layout).EDITOR_TOP));
}
($self._draw_stick)();
return null;
};
$survivor_main.prototype._draw_stick=function(){
var $self=this;
var _v188=(function(v){return truth(v)?v:($self).stick_layout;})(($self).stick_draft); var $x = _v188[0]; var $y = _v188[1]; var $percent = _v188[2];
var $scale = ($percent / 100.0);
var _v189=($self).stick_vec; var $sx = _v189[0]; var $sy = _v189[1];
($self._move)("stick_knob",plus($x,times((times($sx,30) - 22),$scale)),plus($y,times((times($sy,30) - 22),$scale)),times(44,$scale),times(44,$scale));
return null;
};
$survivor_main.prototype._stick_release=function($args){
var $self=this;
if(truth((($self).stick_draft !== null))){
var $p = ($self._stick_pos)($args);
if(truth((function(v){return truth(v)?$p:v;})(($self).stick_active))){
invoke($self,"_track_stick",[].concat($p));
}
($self._stick_up)();
return null;
}
var $pending = null;
if(truth((function(v){return truth(v)?(!truth(($self).stick_sampled)):v;})(($self).stick_active))){
var $p = ($self._stick_pos)($args);
var $pending = (truth($p)?invoke($self,"_stick_direction",[].concat($p)):($self).stick_vec);
}
($self._stick_up)();
$self.stick_pending = $pending;
return null;
};
$survivor_main.prototype._stick_up=(function(_d0){return function($args){
var $self=this;
if ($args === undefined) $args = _d0;
$self.stick_active = false;
$self.stick_pending = null;
$self.stick_vec = [0.0,0.0];
($self._draw_stick)();
return null;
};})(null);
$survivor_main.prototype._start_timer=function(){
var $self=this;
if(truth((($self).timer !== null))){
return null;
}
$self.running = true;
try{
$self.timer = (($factory.CreateGame)($levelId).AddRepeatedTimer)((1.0 / 30.0),attr($self,"on_tick"));
} catch($e){
($_dbg)(modulo("timer fail %s",$e));
$self.running = false;
}
return null;
};
$survivor_main.prototype._stop_timer=function(){
var $self=this;
if(truth((($self).timer === null))){
return null;
}
try{
(($factory.CreateGame)($levelId).CancelTimer)(($self).timer);
} catch(_error){

}
$self.timer = null;
return null;
};
$survivor_main.prototype.on_tick=function(){
var $self=this;
if(truth((!truth(($self).running)))){
return null;
}
var $now = ($CLOCK)();
var $started_at = ($self).last_t;
var $dt = ($now - $started_at);
if(truth((compare(0,$dt) <= 0 && compare($dt,0.004) < 0))){
return null;
}
$self.last_t = $now;
if(truth((function(v){return truth(v)?v:(compare($dt,0.2) > 0);})((compare($dt,0) < 0)))){
var $dt = (1.0 / 30.0);
var $started_at = ($now - $dt);
method(($self).motion_history,"clear");
$self.next_draw = null;
}
try{
($self._tick)($dt,$started_at);
if(truth((function(v){return truth(v)?($self).running:v;})((($self).sound_player !== null)))){
(($self).sound_player.play)((($self).game).sound_events,$now,($self).sound_volume);
} else {
method((($self).game).sound_events,"clear");
}
} catch($e){
var $traceback=M["traceback"];
($_dbg)(modulo("TICK ERR %s\n%s",[$e,($traceback.format_exc)()]));
$self.running = false;
}
return null;
};
$survivor_main.prototype._tick=function($dt,$started_at){
var $self=this;
$self.frame = plus(($self).frame,1);
if(truth((function(v){return truth(v)?(($self).game).wave:v;})((equal(modulo(($self).frame,150),0))))){
($self._checkpoint)();
}
var $g = ($self).game;
var $system = ($clientApi.GetSystem)($MOD,$CLIENT_SYS);
var $pressed = (truth($system)?($system.take_presses)():[]);
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(contains($pressed,80));})((contains($pressed,27))):v;})((equal(($g).state,"wave"))))){
if(truth((function(v){return truth(v)?(equal(($self).pause_mode,"stick_editor")):v;})(($self).paused))){
($self._finish_stick_editor)(false);
} else {
if(truth((function(v){return truth(v)?(($self).pause_mode !== null):v;})(($self).paused))){
($self._pause_submenu)(null);
} else {
($self._toggle_pause)();
}
}
($self._sync_page)();
return null;
}
if(truth(($self).paused)){
if(truth((equal(($self).pause_mode,"stick_editor")))){
($self._update_mouse_stick)();
}
if(truth((equal(($self).pause_mode,"catalog")))){
var $delta = ((contains($pressed,39)) - (contains($pressed,37)));
if(truth($delta)){
($self._catalog_flip)($delta);
}
}
($self._sync_page)();
if(truth((equal(modulo(($self).frame,10),0)))){
($self._layout)(false);
}
if(truth((equal(($self).page,"pause_page")))){
($self._update_pause_hold)();
}
return null;
}
if(truth((contains($pressed,81)))){
($self._quit)();
return null;
}
if(truth((equal(($g).state,"wave")))){
($self._keys_move)($system,$pressed);
$g.move_x = ($self).move_x;
$g.move_y = ($self).move_y;
var $history = ($self).motion_history;
method($history,"append",[$started_at,($battle_art.MotionSnapshot)($g)]);
var $cutoff = (($self).last_t - ($battle_art).DISPLAY_DELAY);
while(truth((function(v){return truth(v)?(compare(at(at($history,1),0),$cutoff) <= 0):v;})((compare(($len)($history),1) > 0)))){
method($history,"popleft");
}
($g.step)($dt);
if(truth((!equal(($g).state,"wave")))){
($self._stick_up)();
($self._on_state_change)();
}
} else {
($self._menu_keys)($pressed);
}
($self._sync_page)();
if(truth((equal(($g).state,"lottery")))){
(($self).machine.tick)($dt);
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(equal(modulo(($self).frame,90),0)):v;})((contains(["levelup","shop","over"],($g).state))):v;})(($self).reward_retry))){
($self._on_state_change)();
}
if(truth((equal(modulo(($self).frame,10),0)))){
($self._layout)(false);
}
if(truth((equal(($g).state,"char")))){
($self._update_gear_hold)();
}
$self.msg_t = ($max)(0.0,(($self).msg_t - $dt));
$self.hud_t = plus(($self).hud_t,$dt);
if(truth((compare(($self).hud_t,0.1) >= 0))){
$self.hud_t = 0.0;
($self._render_hud)();
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(compare((($self).last_t - ($self).last_render_event),0.05) >= 0);})((($self).last_render_event === null)):v;})((equal(($g).state,"wave"))))){
($self._draw_frame)(($CLOCK)());
}
return null;
};
$survivor_main.prototype.render_frame=function(){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(!equal((($self).game).state,"wave"));})(($self).paused);})((!equal(($self).page,"world_page")));})((!truth(($self).running))))){
return null;
}
var $now = ($CLOCK)();
$self.last_render_event = $now;
($self._draw_frame)($now);
return null;
};
$survivor_main.prototype._draw_frame=function($now){
var $self=this;
var $interval = (1.0 / ($self).target_fps);
var $due = ($self).next_draw;
var $tolerance = times($interval,0.22);
if(truth((function(v){return truth(v)?(compare(plus($now,$tolerance),$due) < 0):v;})(($due !== null)))){
return null;
}
if(truth((function(v){return truth(v)?(compare(0,($now - ($self).last_draw)) <= 0 && compare(($now - ($self).last_draw),times($interval,0.5)) < 0):v;})((($self).last_draw !== null)))){
return null;
}
if(truth(($due === null))){
var $due = $now;
}
var $periods = ($max)(1,plus(($int)(((plus($now,$tolerance) - $due) / $interval)),1));
$self.next_draw = plus($due,times($periods,$interval));
var $frame_dt = (truth((($self).last_draw !== null))?($now - ($self).last_draw):0.0);
if(truth((($self).last_draw !== null))){
method(($self).frame_gaps,"append",[$now,($max)(0.0,($now - ($self).last_draw))]);
while(truth((function(v){return truth(v)?(compare(at(at(($self).frame_gaps,0),0),($now - 5.0)) < 0):v;})(($self).frame_gaps))){
method(($self).frame_gaps,"popleft");
}
}
$self.last_draw = $now;
var $view = ($battle_art.timed_view)(($self).game,($self).motion_history,($self).last_t,$now);
$self.display_camera = ($view.follow_camera)(($self).display_camera,$frame_dt);
($self._render)($view);
if(truth((($self).sample_start === null))){
$self.sample_start = $now;
$self.sample_frames = 0;
} else {
$self.sample_frames = plus(($self).sample_frames,1);
var $span = ($now - ($self).sample_start);
if(truth((compare($span,1.0) >= 0))){
var $fps = (($self).sample_frames / $span);
if(truth((($self).measured_fps === null))){
($_dbg)(modulo("battle draw: %.1f frames/s (target %d)",[$fps,($self).target_fps]));
}
$self.measured_fps = $fps;
var _v190=[$now,0]; $self.sample_start = _v190[0]; $self.sample_frames = _v190[1];
}
}
return null;
};
$survivor_main.prototype._keys_move=function($system,$pressed){
var $self=this;
($self._update_mouse_stick)();
var _v191=0.0; var $x = _v191; var $y = _v191;
if(truth($system)){
var $held=function($primary,$arrow){

return (function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:($system.is_key_down)($arrow);})(($system.is_key_down)($primary));})((contains($pressed,$arrow)));})((contains($pressed,$primary)));
return null;
};
if(truth(($held)(68,39))){
var $x = plus($x,1.0);
}
if(truth(($held)(65,37))){
var $x = ($x - 1.0);
}
if(truth(($held)(83,40))){
var $y = plus($y,1.0);
}
if(truth(($held)(87,38))){
var $y = ($y - 1.0);
}
}
var _v192=(function(v){return truth(v)?v:($self).stick_vec;})(($self).stick_pending); var $sx = _v192[0]; var $sy = _v192[1];
$self.stick_pending = null;
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:$sy;})($sx):v;})(($self).stick_active))){
$self.stick_sampled = true;
}
var $x = plus($x,$sx);
var $y = plus($y,$sy);
var _v193=[$x,$y]; $self.move_x = _v193[0]; $self.move_y = _v193[1];
return null;
};
$survivor_main.prototype._menu_keys=function($pressed){
var $self=this;
var $g = ($self).game;
if(truth((equal(($g).state,"home")))){
if(truth((contains($pressed,27)))){
($self._quit)();
} else {
if(truth((contains($pressed,13)))){
($self._enter_character_picker)();
}
}
} else {
if(truth((equal(($g).state,"lottery")))){
if(truth((contains($pressed,27)))){
(($self).machine.back)();
}
} else {
if(truth((equal(($g).state,"catalog")))){
if(truth((contains($pressed,27)))){
($self._close_catalog)();
}
var $delta = ((contains($pressed,39)) - (contains($pressed,37)));
if(truth($delta)){
($self._catalog_flip)($delta);
}
} else {
if(truth((equal(($g).state,"levelup")))){
for (var _v194=iter(($enumerate)([49,50,51,52])), _v195=0; _v195<_v194.length; _v195++) {
var _v196=_v194[_v195]; var $i = _v196[0]; var $key = _v196[1];
if(truth((contains($pressed,$key)))){
($self._click_upgrade)($i);
return null;
}
}
} else {
if(truth((equal(($g).state,"shop")))){
if(truth((contains($pressed,82)))){
($self._click_reroll)();
}
if(truth((contains($pressed,32)))){
($self._click_go)();
}
} else {
if(truth((equal(($g).state,"char")))){
if(truth((contains($pressed,27)))){
($self._return_home)();
return null;
}
if(truth((contains($pressed,37)))){
($self._page)(-1);
}
if(truth((contains($pressed,39)))){
($self._page)(1);
}
if(truth((contains($pressed,13)))){
($self._confirm_char)();
}
} else {
if(truth((equal(($g).state,"weapon")))){
if(truth((contains($pressed,27)))){
($self._menu_close)();
return null;
}
var $delta = ((contains($pressed,39)) - (contains($pressed,37)));
if(truth($delta)){
var $count = ($len)(($g.start_weapon_options)(($self).start_picks));
$self.wep_index = (modulo(plus(plus(($self).wep_index,1),$delta),plus($count,1)) - 1);
if(truth((compare(($self).wep_index,0) >= 0))){
$self.wep_page = floorDiv(($self).wep_index,($L).START_WEAPON_SLOTS);
}
($self._render_weapon_picker)();
}
if(truth((contains($pressed,13)))){
($self._start_with_weapon)();
}
}
}
}
}
}
}
}
return null;
};
$survivor_main.prototype._checkpoint=function(){
var $self=this;
var $new = (($self).profile.record)(($self).game);
if(truth((function(v){return truth(v)?(!truth(($self._all_characters)())):v;})($new))){
method(($self).run_unlocks,"extend",$new);
(($self).game.say)(plus("\u00a7a\u89e3\u9501\u89d2\u8272  ",method("\u3001","join",(function(){var out=[];for (var _v197=iter($new), _v198=0; _v198<_v197.length; _v198++) {
var $c = _v197[_v198];
out.push(at(at(($T).CHARS,$c),0));
} return out;}()))),3);
}
if(truth((function(v){return truth(v)?v:(!truth((($self).profile).loaded));})((($self).profile).dirty))){
try{
(($self).profile.save)((($clientApi.GetSystem)($MOD,$CLIENT_SYS)).game_config);
} catch($error){
($_dbg)(modulo("save character progress: %s",$error));
}
}
return null;
};
$survivor_main.prototype._all_characters=function(){
var $self=this;
return ($bool)(($getattr)(($clientApi.GetSystem)($MOD,$CLIENT_SYS),"all_characters",false));
return null;
};
$survivor_main.prototype._can_select=function($cid){
var $self=this;
return (function(v){return truth(v)?v:(($self).profile.unlocked)($cid);})(($self._all_characters)());
return null;
};
$survivor_main.prototype._reset_game=(function(_d0){return function($state){
var $self=this;
if ($state === undefined) $state = _d0;
$self.display_camera = null;
($self._checkpoint)();
$self.run_unlocks = [];
$self.hotbar_page = 0;
$self.paid_tickets = [0,0,0];
$self.wave_award = "";
$self.reward_retry = false;
$self.game = ($E.Game)(intersect(($int)(times(($time.time)(),1000)),2147483647));
($self).game.state = $state;
($self).game.difficulty = ($self).difficulty;
$self.sel_char = null;
$self.fusion_members = [];
$self.char_page = 0;
$self.char_gear_page = 0;
($self._clear_gear_hold)();
$self.wep_page = 0;
$self.wep_index = 0;
$self.paused = false;
$self.msg_t = 0.0;
($self._stick_up)();
($self._clear_world)();
($self._on_state_change)();
($self._start_timer)();
return null;
};})("char");
$survivor_main.prototype._clear_world=function(){
var $self=this;
for (var _v199=iter($WORLD_NAMES), _v200=0; _v200<_v199.length; _v200++) {
var $name = _v199[_v200];
($self._vis)($name,false);
}
return null;
};
$survivor_main.prototype._restart=function(){
var $self=this;
($self._reset_game)();
return null;
};
$survivor_main.prototype.request_prize=function($index,$receipt){
var $self=this;
(($clientApi.GetSystem)($MOD,$CLIENT_SYS).NotifyToServer)("survivor_prize_claim",mapping([["index",$index],["receipt",$receipt]]));
return null;
};
$survivor_main.prototype.request_tickets=function($earned,$order){
var $self=this;
(($clientApi.GetSystem)($MOD,$CLIENT_SYS).NotifyToServer)("survivor_tickets",mapping([["earned",$earned],["order",$order]]));
return null;
};
$survivor_main.prototype._award_tickets=function(){
var $self=this;
var $g = ($self).game;
var $target = ($rewards.milestones)(($g).cleared_wave,($g).kills,($g).difficulty);
var $delta = (function(){var out=[];for (var _v201=iter(($zip)($target,($self).paid_tickets)), _v202=0; _v202<_v201.length; _v202++) {
var _v203=_v201[_v202]; var $a = _v203[0]; var $b = _v203[1];
out.push(($max)(0,($a - $b)));
} return out;}());
if(truth(($any)($delta))){
var _v204=(($self).machine.transact)(function($locker){

return ($locker.credit)($delta);
return null;
}); var $ok = _v204[0]; var $_ = _v204[1];
$self.reward_retry = (!truth($ok));
if(truth($ok)){
$self.paid_tickets = (function(){var out=[];for (var _v205=iter(($zip)(($self).paid_tickets,$delta)), _v206=0; _v206<_v205.length; _v206++) {
var _v207=_v205[_v206]; var $a = _v207[0]; var $b = _v207[1];
out.push(plus($a,$b));
} return out;}());
$self.wave_award = plus("\u672c\u5c40\u83b7\u5f97  ",($rewards.describe)($delta));
(($self).machine.sync)();
method(($g).sound_events,"add","crate");
} else {
$self.wave_award = "\u5956\u5238\u5b58\u6863\u6682\u4e0d\u53ef\u7528";
}
}
return null;
};
$survivor_main.prototype._enter_endless=function(){
var $self=this;
if(truth((($self).game.enter_endless)())){
($self._on_state_change)();
}
return null;
};
$survivor_main.prototype._enter_character_picker=function(){
var $self=this;
if(truth((equal((($self).game).state,"home")))){
method((($self).game).sound_events,"add","select");
($self).game.state = "char";
}
return null;
};
$survivor_main.prototype._open_catalog=function(){
var $self=this;
if(truth((equal((($self).game).state,"home")))){
($self._load_catalog)(0,0);
($self).game.state = "catalog";
}
return null;
};
$survivor_main.prototype._toggle_framerate=function(){
var $self=this;
$self.target_fps = (truth((equal(($self).target_fps,120)))?60:120);
var _v208=null; $self.next_draw = _v208; $self.sample_start = _v208; $self.measured_fps = _v208;
$self.sample_frames = 0;
try{
(($factory.CreateConfigClient)($levelId).SetConfigData)($FRAME_CONFIG,mapping([["fps",($self).target_fps]]),true);
} catch($e){
($_dbg)(modulo("save frame setting: %s",$e));
}
if(truth((equal(($self).page,"home_page")))){
($self._text)("home_fps_text",($self._home_fps_label)());
} else {
($self._render_pause)();
}
return null;
};
$survivor_main.prototype._home_fps_label=function(){
var $self=this;
return modulo("%s   \u2039  %d \u5e27  \u203a",[at(($L).HOME_CAPTIONS,"home_fps"),($self).target_fps]);
return null;
};
$survivor_main.prototype._close_catalog=function(){
var $self=this;
if(truth(($self).paused)){
($self._pause_submenu)(null);
} else {
($self).game.state = "home";
}
return null;
};
$survivor_main.prototype._load_catalog=function($category,$sort){
var $self=this;
$self.catalog_category = $category;
$self.catalog_sort = $sort;
$self.catalog_entries = ($catalog.ordered_ids)($category,$sort);
var _v209=0; $self.catalog_page = _v209; $self.catalog_slot = _v209; $self.catalog_tier = _v209;
return null;
};
$survivor_main.prototype._change_catalog_category=function($category){
var $self=this;
if(truth((!equal($category,($self).catalog_category)))){
($self._load_catalog)($category,0);
($self._render_catalog)();
}
return null;
};
$survivor_main.prototype._sort_catalog=function(){
var $self=this;
($self._load_catalog)(($self).catalog_category,(1 - ($self).catalog_sort));
($self._render_catalog)();
return null;
};
$survivor_main.prototype._catalog_flip=function($delta){
var $self=this;
var $page = plus(($self).catalog_page,$delta);
if(truth((compare(0,$page) <= 0 && compare($page,($self._catalog_pages)()) < 0))){
$self.catalog_page = $page;
var _v210=0; $self.catalog_slot = _v210; $self.catalog_tier = _v210;
($self._render_catalog)();
}
return null;
};
$survivor_main.prototype._catalog_pages=function(){
var $self=this;
return ($max)(1,floorDiv((plus(($len)(($self).catalog_entries),($L).CATALOG_SLOTS) - 1),($L).CATALOG_SLOTS));
return null;
};
$survivor_main.prototype._catalog_visible_entries=function(){
var $self=this;
var $offset = times(($self).catalog_page,($L).CATALOG_SLOTS);
return slicePy(($self).catalog_entries,$offset,plus($offset,($L).CATALOG_SLOTS),null);
return null;
};
$survivor_main.prototype._pick_catalog_slot=function($index){
var $self=this;
if(truth((function(v){return truth(v)?(!equal($index,($self).catalog_slot)):v;})((compare($index,($len)(($self._catalog_visible_entries)())) < 0)))){
$self.catalog_slot = $index;
$self.catalog_tier = 0;
($self._render_catalog)();
}
return null;
};
$survivor_main.prototype._catalog_cycle_tier=function(){
var $self=this;
var $entries = ($self._catalog_visible_entries)();
var $tiers = (truth($entries)?($catalog.levels)(($self).catalog_category,at($entries,($self).catalog_slot)):[]);
if(truth($tiers)){
$self.catalog_tier = modulo(plus(($self).catalog_tier,1),($len)($tiers));
($self._render_catalog)();
}
return null;
};
$survivor_main.prototype._return_home=function(){
var $self=this;
($self._reset_game)("home");
return null;
};
$survivor_main.prototype._quit=function(){
var $self=this;
$self.running = false;
($self._stop_timer)();
try{
($clientApi.PopScreen)();
} catch(_error){

}
return null;
};
$survivor_main.prototype._menu_close=function(){
var $self=this;
if(truth(($self).paused)){
$self.paused = false;
($self._on_state_change)();
return null;
}
if(truth((contains(["char","over"],(($self).game).state)))){
($self._return_home)();
} else {
if(truth((equal((($self).game).state,"weapon")))){
if(truth(($self).start_picks)){
method(($self).start_picks,"pop");
} else {
($self).game.state = "char";
}
($self._on_state_change)();
}
}
return null;
};
$survivor_main.prototype._page=function($delta){
var $self=this;
var $g = ($self).game;
if(truth((equal(($g).state,"char")))){
var $n = ($len)(($self._char_list)());
var $pages = ($max)(1,floorDiv((plus($n,($L).CHAR_SLOTS) - 1),($L).CHAR_SLOTS));
$self.char_page = modulo(plus(($self).char_page,$delta),$pages);
$self.char_gear_page = 0;
} else {
if(truth((equal(($g).state,"weapon")))){
var $n = ($len)(($g.start_weapon_options)(($self).start_picks));
var $pages = ($max)(1,floorDiv((plus($n,($L).START_WEAPON_SLOTS) - 1),($L).START_WEAPON_SLOTS));
$self.wep_page = modulo(plus(($self).wep_page,$delta),$pages);
$self.wep_index = times(($self).wep_page,($L).START_WEAPON_SLOTS);
}
}
($self._on_state_change)();
return null;
};
$survivor_main.prototype._diff=function($delta){
var $self=this;
$self.difficulty = ($max)(0,($min)(10,plus(($self).difficulty,$delta)));
if(truth((equal((($self).game).state,"char")))){
($self).game.difficulty = ($self).difficulty;
}
($self._on_state_change)();
return null;
};
$survivor_main.prototype._char_list=function(){
var $self=this;
return (($self).game.character_list)();
return null;
};
$survivor_main.prototype._pick_char=function($idx){
var $self=this;
if(truth((equal((($self).game).state,"char")))){
var $roster = ($self._char_list)();
var $pos = plus(times(($self).char_page,($L).CHAR_SLOTS),$idx);
if(truth((compare($pos,($len)($roster)) < 0))){
$self.sel_char = at(at($roster,$pos),0);
method((($self).game).sound_events,"add","select");
$self.char_gear_page = 0;
($self._on_state_change)();
}
}
return null;
};
$survivor_main.prototype._gear_page=function($delta){
var $self=this;
if(truth((function(v){return truth(v)?(!truth(($self).paused)):v;})((equal((($self).game).state,"char"))))){
$self.char_gear_page = plus(($self).char_gear_page,$delta);
($self._render_char_gear)(($self).sel_char);
}
return null;
};
$survivor_main.prototype._change_fusion_member=function($delta){
var $self=this;
if(truth((function(v){return truth(v)?v:(($self).sel_char === null);})((!equal((($self).game).state,"char"))))){
return null;
}
var $members = ($self).fusion_members;
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(compare(($len)($members),($E).MAX_FUSION) < 0):v;})(($self._can_select)(($self).sel_char)):v;})((equal($delta,1))))){
method($members,"append",($self).sel_char);
} else {
if(truth((function(v){return truth(v)?(contains($members,($self).sel_char)):v;})((equal($delta,-1))))){
erase($members,((($len)($members) - 1) - method(slicePy($members,null,null,-1),"index",($self).sel_char)));
}
}
($self._render_char_picker)();
return null;
};
$survivor_main.prototype._confirm_char=function(){
var $self=this;
var $g = ($self).game;
var $char = method(($T).CHARS,"get",($self).sel_char);
if(truth((function(v){return truth(v)?v:($char === null);})((!equal(($g).state,"char"))))){
return null;
}
var $members = (function(v){return truth(v)?v:[($self).sel_char];})(($self).fusion_members);
if(truth((function(v){return truth(v)?v:(!truth((function(){for (var _v211=iter($members), _v212=0; _v212<_v211.length; _v212++) {
var $c = _v211[_v212];
if(!truth(($self._can_select)($c)))return false;
} return true;}())));})((!truth(($self._can_select)(($self).sel_char)))))){
return null;
}
if(truth((!truth(($g.prepare_characters)($members))))){
return null;
}
$self.start_picks = [];
if(truth((!truth(($g.start_weapon_options)())))){
($g.start_prepared_run)();
} else {
$self.wep_page = 0;
$self.wep_index = 0;
$g.state = "weapon";
method(($g).sound_events,"add","select");
}
($self._on_state_change)();
return null;
};
$survivor_main.prototype._pick_start_weapon=function($slot){
var $self=this;
var $g = ($self).game;
if(truth((!equal(($g).state,"weapon")))){
return null;
}
var $index = (truth($slot)?(plus(times(($self).wep_page,($L).START_WEAPON_SLOTS),$slot) - 1):-1);
if(truth((compare($index,($len)(($g.start_weapon_options)(($self).start_picks))) >= 0))){
return null;
}
$self.wep_index = $index;
method(($g).sound_events,"add","select");
($self._render_weapon_picker)();
return null;
};
$survivor_main.prototype._start_with_weapon=function(){
var $self=this;
var $g = ($self).game;
if(truth((function(v){return truth(v)?v:(!truth((function(){for (var _v213=iter(($g).character_ids), _v214=0; _v214<_v213.length; _v214++) {
var $c = _v213[_v214];
if(!truth(($self._can_select)($c)))return false;
} return true;}())));})((!equal(($g).state,"weapon"))))){
return null;
}
var $opts = ($g.start_weapon_options)(($self).start_picks);
if(truth($opts)){
var $weapon = (truth((compare(($self).wep_index,0) < 0))?(($g).rng.choice)($opts):at($opts,($self).wep_index));
method(($self).start_picks,"append",$weapon);
if(truth((!truth(($g.start_weapon_options)(($self).start_picks))))){
($g.start_prepared_run)(($tuple)(($self).start_picks));
} else {
var _v215=0; $self.wep_index = _v215; $self.wep_page = _v215;
}
}
($self._on_state_change)();
return null;
};
$survivor_main.prototype._click_upgrade=function($idx){
var $self=this;
var $g = ($self).game;
if(truth((!equal(($g).state,"levelup")))){
return null;
}
($g.choose_upgrade)($idx);
($self._on_state_change)();
return null;
};
$survivor_main.prototype._click_shop=function($idx){
var $self=this;
var $g = ($self).game;
if(truth((!equal(($g).state,"shop")))){
return null;
}
var $slot = at(($g).shop,$idx);
if(truth((function(v){return truth(v)?v:method($slot,"get","locked");})(method($slot,"get","sold")))){
return null;
}
method(($g).sound_events,"add",(truth(($g.buy_shop)($idx))?"trade":"reject"));
($self._msg)(($g).notice);
($self._render_shop)();
return null;
};
$survivor_main.prototype._click_lock=function($idx){
var $self=this;
var $g = ($self).game;
if(truth((!equal(($g).state,"shop")))){
return null;
}
($g.toggle_lock)($idx);
($self._on_state_change)();
return null;
};
$survivor_main.prototype._select_shop_weapon=function($idx){
var $self=this;
var $g = ($self).game;
var $pos = plus(times(($self).shop_weapon_page,($shop_view).WEAPON_SLOTS),$idx);
if(truth((function(v){return truth(v)?v:(!truth((compare(0,$pos) <= 0 && compare($pos,($len)(($g).weapons)) < 0)));})((!equal(($g).state,"shop"))))){
return null;
}
$self.shop_selected_weapon = at(($g).weapons,$pos);
if(truth((($self).shop_group !== null))){
var $groups = ($shop_view.active_sets)($g,(($self).shop_selected_weapon).wid);
if(truth($groups)){
$self.shop_group = at($groups,0);
}
}
($self._render_shop)();
return null;
};
$survivor_main.prototype._merge_shop_weapon=function(){
var $self=this;
var $g = ($self).game;
if(truth((!truth(($g.merge_equipped)(($self).shop_selected_weapon))))){
return null;
}
$self.shop_selected_weapon = null;
($self._msg)(($g).notice);
($self._render_shop)();
return null;
};
$survivor_main.prototype._sell_shop_weapon=function(){
var $self=this;
var $g = ($self).game;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:($g.stat)("lock_current_weapons");})((!contains(($g).weapons,($self).shop_selected_weapon)));})((!equal(($g).state,"shop"))))){
return null;
}
($g.sell_weapon)(method(($g).weapons,"index",($self).shop_selected_weapon));
method(($g).sound_events,"add","trade");
$self.shop_selected_weapon = null;
($self._msg)(($g).notice);
($self._render_shop)();
return null;
};
$survivor_main.prototype._click_reroll=function(){
var $self=this;
var $g = ($self).game;
if(truth((!equal(($g).state,"shop")))){
return null;
}
var $affordable = (compare(($g).gold,($g.reroll_price)()) >= 0);
($g.reroll)();
method(($g).sound_events,"add",(truth($affordable)?"trade":"reject"));
($self._msg)((truth($affordable)?"":($g).notice));
($self._render_shop)();
return null;
};
$survivor_main.prototype._click_go=function(){
var $self=this;
var $g = ($self).game;
if(truth((equal(($g).state,"shop")))){
var _v216=0; $self.item_page = _v216; $self.shop_weapon_page = _v216;
($self._msg)("");
($g.leave_shop)();
($self._on_state_change)();
}
return null;
};
$survivor_main.prototype._toggle_pause=function(){
var $self=this;
if(truth((!equal((($self).game).state,"wave")))){
return null;
}
$self.paused = (!truth(($self).paused));
method((($self).game).sound_events,"add","select");
$self.pause_mode = null;
if(truth(($self).paused)){
$self.pause_scene = [];
var $summons = (function(){var out=[];for (var _v217=iter(($enumerate)(($self).ground_slots)), _v218=0; _v218<_v217.length; _v218++) {
var _v219=_v217[_v218]; var $i = _v219[0]; var $owner = _v219[1];
if(truth((function(v){return truth(v)?(!truth(($isinstance)($owner,($E).Gold))):v;})(($owner !== null)))){out.push(modulo("ground%d",$i));}
} return out;}());
for (var _v223=iter(plus(plus(["player"],$summons),(function(){var out=[];for (var _v225=iter($WORLD_NAMES), _v226=0; _v226<_v225.length; _v226++) {
var $n = _v225[_v226];
if(truth((function(v){return truth(v)?(!contains($summons,$n)):v;})(method($n,"startswith",["battle_weapon","enemy","bullet","ground","attack","impact"])))){out.push($n);}
} return out;}()))), _v224=0; _v224<_v223.length; _v224++) {
var $name = _v223[_v224];
if(truth((function(v){return truth(v)?v:(!contains(($self).pos,$name));})((!truth(method(($self).vis,"get",$name)))))){
continue;
}
var _v220=at(($self).pos,$name); var _v221=_v220[0]; var $x = _v221[0]; var $y = _v221[1]; var _v222=_v220[1]; var $w = _v222[0]; var $h = _v222[1];
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare($y,($self).screen_h) > 0);})((compare($x,($self).screen_w) > 0));})((compare(plus($y,$h),0) < 0));})((compare(plus($x,$w),0) < 0)))){
continue;
}
var $rect = [(($x - ($self).ox) / ($self).k),(($y - ($self).oy) / ($self).k),($w / ($self).k),($h / ($self).k)];
var $texture = method(($self).spr,"get",$name,($art).GOLD_ICON);
method(($self).pause_scene,"append",[$texture,$rect,method(($self).alpha,"get",$name,1.0)]);
if(truth((equal(($len)(($self).pause_scene),($pause_view).SCENE_SLOTS)))){
break;
}
}
var _v227=false; $self.pause_secondary = _v227; $self.pause_rarity = _v227;
$self.pause_group = null;
var _v228=0; $self.pause_item_page = _v228; $self.pause_weapon_page = _v228;
}
($self._stick_up)();
var _v229=0.0; $self.move_x = _v229; $self.move_y = _v229; ($self).game.move_x = _v229; ($self).game.move_y = _v229;
$self.last_t = ($CLOCK)();
($self._on_state_change)();
return null;
};
$survivor_main.prototype._pause_submenu=function($mode){
var $self=this;
$self.pause_mode = $mode;
($self._on_state_change)();
return null;
};
$survivor_main.prototype._resize_stick=function($delta){
var $self=this;
var _v230=($self).stick_draft; var $x = _v230[0]; var $y = _v230[1]; var $percent = _v230[2];
$self.stick_draft = ($stick_layout.placement)($x,$y,plus($percent,$delta));
($self._render_stick_editor)();
return null;
};
$survivor_main.prototype._reset_stick_layout=function(){
var $self=this;
$self.stick_draft = ($stick_layout).DEFAULT;
($self._render_stick_editor)();
return null;
};
$survivor_main.prototype._finish_stick_editor=function($save){
var $self=this;
if(truth($save)){
var _v231=($self).stick_draft; var $x = _v231[0]; var $y = _v231[1]; var $percent = _v231[2];
var $data = mapping([["x",($int)(($round)($x))],["y",($int)(($round)($y))],["size",$percent]]);
try{
if(truth((equal((($factory.CreateConfigClient)($levelId).SetConfigData)(($stick_layout).CONFIG,$data,true),false)))){
throw ($IOError)("write failed");
}
} catch($e){
($_dbg)(modulo("save joystick: %s",$e));
($self._text)("stick_instruction","\u4fdd\u5b58\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5");
return null;
}
$self.stick_layout = ($stick_layout.load)($data);
}
$self.stick_draft = null;
($self._stick_up)();
($self._place_stick)();
($self._pause_submenu)("settings");
return null;
};
$survivor_main.prototype._render_stick_editor=function(){
var $self=this;
for (var _v232=iter(["stick_base","stick_knob","stick_hit"]), _v233=0; _v233<_v232.length; _v233++) {
var $name = _v232[_v233];
($self._vis)($name,true);
}
($self._place_stick)();
($self._text)("stick_instruction","\u70b9\u51fb\u6216\u62d6\u52a8\uff0c\u8c03\u6574\u6447\u6746\u4f4d\u7f6e");
($self._text)("stick_scale",modulo("%d%%",at(($self).stick_draft,2)));
for (var _v234=iter(($zip)(($stick_layout).BUTTONS,["\u7f29\u5c0f","\u653e\u5927","\u6062\u590d\u9ed8\u8ba4","\u53d6\u6d88","\u4fdd\u5b58"])), _v235=0; _v235<_v234.length; _v235++) {
var _v236=_v234[_v235]; var $name = _v236[0]; var $caption = _v236[1];
($self._text)(plus($name,"_text"),$caption);
}
return null;
};
$survivor_main.prototype._pause_tab=function($secondary){
var $self=this;
if(truth((($self).pause_group === null))){
$self.pause_secondary = $secondary;
} else {
$self.pause_group = ($shop_view.cycle_set)(($self).game,($self).pause_group,(truth($secondary)?1:-1));
}
($self._render_pause)();
return null;
};
$survivor_main.prototype._toggle_pause_sets=function(){
var $self=this;
$self.pause_group = (truth((($self).pause_group === null))?($shop_view.cycle_set)(($self).game):null);
($self._render_pause)();
return null;
};
$survivor_main.prototype._pause_sort=function(){
var $self=this;
$self.pause_rarity = (!truth(($self).pause_rarity));
$self.pause_item_page = 0;
($self._render_pause)();
return null;
};
$survivor_main.prototype._pause_flip=function($weapons){
var $self=this;
if(truth($weapons)){
var $pages = ($shop_view.page_count)((($self).game).weapons,($pause_view).WEAPONS);
$self.pause_weapon_page = modulo(plus(($self).pause_weapon_page,1),$pages);
} else {
var $pages = ($shop_view.page_count)(attr(($self).game,"items"),($pause_view).ITEMS);
$self.pause_item_page = modulo(plus(($self).pause_item_page,1),$pages);
}
($self._render_pause)();
return null;
};
$survivor_main.prototype._pause_action=function($index){
var $self=this;
if(truth((function(v){return truth(v)?v:(!equal(($self).page,"pause_page"));})((!truth(($self).paused))))){
return null;
}
var $mode = ($self).pause_mode;
if(truth(($mode === null))){
if(truth((equal($index,0)))){
($self._toggle_pause)();
} else {
if(truth((equal($index,3)))){
($self._load_catalog)(0,0);
($self._pause_submenu)("catalog");
} else {
($self._pause_submenu)((truth((equal($index,4)))?"settings":$index));
}
}
} else {
if(truth((equal($index,0)))){
($self._pause_submenu)(null);
} else {
if(truth((function(v){return truth(v)?(equal($index,2)):v;})((equal($mode,"settings"))))){
($self._toggle_framerate)();
} else {
if(truth((function(v){return truth(v)?(equal($index,4)):v;})((equal($mode,"settings"))))){
$self.stick_draft = ($self).stick_layout;
($self._pause_submenu)("stick_editor");
} else {
if(truth((function(v){return truth(v)?(equal($index,3)):v;})((equal($mode,"settings"))))){
$self.sound_volume = at($VOLUMES,modulo(plus(method($VOLUMES,"index",($self).sound_volume),1),($len)($VOLUMES)));
try{
(($factory.CreateConfigClient)($levelId).SetConfigData)($SOUND_CONFIG,mapping([["volume",($self).sound_volume]]),true);
} catch($e){
($_dbg)(modulo("save volume: %s",$e));
}
method((($self).game).sound_events,"add","select");
($self._render_pause)();
} else {
if(truth((equal($index,1)))){
if(truth((equal($mode,"settings")))){
$self.damage_numbers = (!truth(($self).damage_numbers));
($self._render_pause)();
} else {
if(truth((equal($mode,1)))){
var _v237=[(($self).game).character_ids,(($self).game).start_weapon]; var $members = _v237[0]; var $wid = _v237[1];
($self._reset_game)();
$self.sel_char = at($members,0);
$self.fusion_members = ($list)($members);
(($self).game.start_run)($members,$wid);
} else {
if(truth((equal($mode,2)))){
$self.paused = false;
(($self).game.finish)(false);
($self).game.reason = "\u672c\u8f6e\u5df2\u7ed3\u675f";
} else {
if(truth((equal($mode,5)))){
($self._return_home)();
}
}
}
}
}
}
}
}
}
}
return null;
};
$survivor_main.prototype._msg=(function(_d0){return function($text,$seconds){
var $self=this;
if ($seconds === undefined) $seconds = _d0;
$self.msg = (function(v){return truth(v)?v:"";})($text);
$self.msg_t = $seconds;
return null;
};})(2.0);
$survivor_main.prototype._on_state_change=function(){
var $self=this;
if(truth((!equal(($self).page,($self._wanted_page)())))){
return null;
}
var $g = ($self).game;
var $state = ($g).state;
for (var _v238=iter($MENU_COMMON), _v239=0; _v239<_v238.length; _v239++) {
var $name = _v238[_v239];
($self._vis)($name,false);
}
for (var _v240=iter($UP_ROWS), _v241=0; _v241<_v240.length; _v241++) {
var $name = _v240[_v241];
($self._vis)($name,false);
}
for (var _v242=iter($SHOP), _v243=0; _v243<_v242.length; _v243++) {
var $name = _v242[_v243];
($self._vis)($name,false);
}
for (var _v244=iter($PAUSE), _v245=0; _v245<_v244.length; _v245++) {
var $name = _v244[_v245];
($self._vis)($name,false);
}
for (var _v246=iter($OVER), _v247=0; _v247<_v246.length; _v247++) {
var $name = _v246[_v247];
($self._vis)($name,false);
}
if(truth(($self).paused)){
($self._show_static_hud)(false);
if(truth((equal(($self).pause_mode,"stick_editor")))){
($self._render_stick_editor)();
} else {
if(truth((equal(($self).pause_mode,"catalog")))){
($self._render_catalog)();
} else {
($self._render_pause)();
}
}
return null;
}
if(truth((!equal($state,"wave")))){
($self._sprite)("floor",($art).MENU_FLOOR);
($self._move)("floor",0,0,($L).DESIGN_W,($L).DESIGN_H);
}
($self._show_static_hud)((equal($state,"wave")));
if(truth((equal($state,"over")))){
($self._award_tickets)();
}
if(truth((equal($state,"lottery")))){
(($self).machine.render)();
return null;
}
if(truth((equal($state,"home")))){
for (var _v248=iter($HOME_NAMES), _v249=0; _v249<_v248.length; _v249++) {
var $name = _v248[_v249];
($self._vis)($name,true);
}
for (var _v250=iter(($L).HOME_BUTTONS), _v251=0; _v251<_v250.length; _v251++) {
var $name = _v250[_v251];
($self._text)(plus($name,"_text"),(truth((equal($name,"home_fps")))?($self._home_fps_label)():at(($L).HOME_CAPTIONS,$name)));
}
return null;
}
if(truth((equal($state,"catalog")))){
($self._render_catalog)();
return null;
}
if(truth((equal($state,"char")))){
($self._render_char_picker)();
} else {
if(truth((equal($state,"weapon")))){
($self._render_weapon_picker)();
} else {
if(truth((equal($state,"levelup")))){
($self._render_levelup)();
} else {
if(truth((equal($state,"shop")))){
($self._render_shop)();
} else {
if(truth((equal($state,"over")))){
($self._render_over)();
}
}
}
}
}
($self._render_hud)();
return null;
};
$survivor_main.prototype._render_catalog=function(){
var $self=this;
var $category = ($self).catalog_category;
for (var _v252=iter(($L).CATALOG), _v253=0; _v253<_v252.length; _v253++) {
var $name = _v252[_v253];
($self._vis)($name,true);
}
for (var _v254=iter(($L).CATALOG_BUTTONS), _v255=0; _v255<_v254.length; _v255++) {
var $name = _v254[_v255];
($self._vis)(plus($name,"_text"),true);
}
for (var _v257=iter(($enumerate)(($L).CATALOG_TABS)), _v258=0; _v258<_v257.length; _v258++) {
var _v259=_v257[_v258]; var $index = _v259[0]; var $tab = _v259[1];
var $active = (equal($index,$category));
($self._text)(plus($tab,"_text"),plus((truth($active)?"\u00a7a":"\u00a7f"),at(($catalog).CATEGORIES,$index)));
if(truth($active)){
var _v256=at(($L).CATALOG,$tab); var $x = _v256[0]; var $y = _v256[1]; var $w = _v256[2]; var $h = _v256[3];
($self._move)("catalog_tab_line",plus($x,10),(plus($y,$h) - 7),($w - 20),4);
}
}
($self._text)("catalog_back_text","< \u8fd4\u56de");
($self._text)("catalog_title","\u56fe\u9274");
($self._text)("catalog_sort_text",modulo("\u6392\u5e8f  %s",at(at(($catalog).SORT_LABELS,$category),($self).catalog_sort)));
($self._text)("catalog_count",modulo("%d \u79cd%s",[($len)(($self).catalog_entries),at(($catalog).CATEGORIES,$category)]));
var $pages = ($self._catalog_pages)();
($self._text)("catalog_page_num",modulo("%d / %d",[plus(($self).catalog_page,1),$pages]));
for (var _v260=iter([["catalog_prev",(compare(($self).catalog_page,0) > 0),"< \u4e0a\u4e00\u9875"],["catalog_next",(compare(plus(($self).catalog_page,1),$pages) < 0),"\u4e0b\u4e00\u9875 >"]]), _v261=0; _v261<_v260.length; _v261++) {
var _v262=_v260[_v261]; var $button = _v262[0]; var $shown = _v262[1]; var $caption = _v262[2];
($self._vis)($button,$shown);
($self._vis)(plus($button,"_text"),$shown);
($self._text)(plus($button,"_text"),$caption);
}
var $entries = ($self._catalog_visible_entries)();
for (var _v263=iter(($range)(($L).CATALOG_SLOTS)), _v264=0; _v264<_v263.length; _v264++) {
var $i = _v263[_v264];
var $visible = (compare($i,($len)($entries)) < 0);
($self._vis)(modulo("catalog_slot%d",$i),$visible);
($self._vis)(modulo("catalog_icon%d",$i),$visible);
if(truth($visible)){
($self._sprite)(modulo("catalog_icon%d",$i),($catalog.icon)($category,at($entries,$i)));
}
}
for (var _v265=iter(["catalog_focus","catalog_detail_icon","catalog_detail_frame"]), _v266=0; _v266<_v265.length; _v266++) {
var $name = _v265[_v266];
($self._vis)($name,($bool)($entries));
}
if(truth((!truth($entries)))){
for (var _v267=iter(["catalog_name","catalog_meta","catalog_price","catalog_info"]), _v268=0; _v268<_v267.length; _v268++) {
var $name = _v267[_v268];
($self._text)($name,(truth((equal($name,"catalog_name")))?"\u6682\u65e0\u6761\u76ee":""));
}
($self._vis)("catalog_tier",false);
($self._vis)("catalog_tier_text",false);
return null;
}
var $entry = at($entries,($self).catalog_slot);
invoke($self,"_move",["catalog_focus"].concat(($L.catalog_slot_rect)(($self).catalog_slot)));
var $tiers = ($catalog.levels)($category,$entry);
var $tier = (truth($tiers)?at($tiers,($self).catalog_tier):null);
var $detail = ($catalog.detail)($category,$entry,$tier);
($self._sprite)("catalog_detail_frame",(truth((equal($category,1)))?($art.weapon_level_frame)($tier):"textures/survivor/char_inset"));
($self._sprite)("catalog_detail_icon",attr($detail,"icon"));
($self._text)("catalog_name",($detail).name);
($self._text)("catalog_meta",($detail).meta);
($self._text)("catalog_price",($detail).price);
($self._text)("catalog_info",($detail).info);
($self._vis)("catalog_tier",(compare(($len)($tiers),1) > 0));
($self._vis)("catalog_tier_text",(compare(($len)($tiers),1) > 0));
if(truth((compare(($len)($tiers),1) > 0))){
($self._text)("catalog_tier_text",modulo("\u5207\u6362\u7b49\u7ea7  %d / %d",[plus(($self).catalog_tier,1),($len)($tiers)]));
}
return null;
};
$survivor_main.prototype._panel_open=(function(_d0){return function($title,$hint,$close){
var $self=this;
if ($close === undefined) $close = _d0;
for (var _v269=iter(["menu_dim","menu_panel","menu_title"]), _v270=0; _v270<_v269.length; _v270++) {
var $name = _v269[_v270];
($self._vis)($name,true);
}
($self._text)("menu_title",$title);
($self._vis)("menu_hint",($bool)($hint));
if(truth($hint)){
($self._text)("menu_hint",$hint);
}
($self._vis)("menu_close",$close);
($self._vis)("menu_close_text",$close);
return null;
};})(true);
$survivor_main.prototype._render_char_picker=function(){
var $self=this;
var $roster = ($self._char_list)();
var $pages = ($max)(1,floorDiv((plus(($len)($roster),($L).CHAR_SLOTS) - 1),($L).CHAR_SLOTS));
$self.char_page = ($min)(($self).char_page,($pages - 1));
var $start = times(($self).char_page,($L).CHAR_SLOTS);
var $entries = slicePy($roster,$start,plus($start,($L).CHAR_SLOTS),null);
var $selected = ($next)((function(){var out=[];for (var _v271=iter($entries), _v272=0; _v272<_v271.length; _v272++) {
var $entry = _v271[_v272];
if(truth((equal(at($entry,0),($self).sel_char)))){out.push($entry);}
} return out;}()),(truth($entries)?at($entries,0):null));
$self.sel_char = (truth($selected)?at($selected,0):null);
($self._vis)("char_backdrop",true);
for (var _v273=iter(($L).CHAR_PICKER), _v274=0; _v274<_v273.length; _v274++) {
var $name = _v273[_v274];
if(truth((!contains(($L).CHAR_GEAR_TIP,$name)))){
($self._vis)($name,true);
}
}
for (var _v275=iter(($L).CHAR_BUTTONS), _v276=0; _v276<_v275.length; _v276++) {
var $name = _v275[_v276];
($self._vis)(plus($name,"_text"),true);
}
for (var _v277=iter(["char_prev","char_next"]), _v278=0; _v278<_v277.length; _v278++) {
var $name = _v277[_v278];
($self._vis)($name,(compare($pages,1) > 0));
($self._vis)(plus($name,"_text"),(compare($pages,1) > 0));
}
var $all_open = ($self._all_characters)();
var $usable = ($set)((function(){var out=[];for (var _v279=iter(($E).CHARACTER_ROSTER), _v280=0; _v280<_v279.length; _v280++) {
var $c = _v279[_v280];
if(truth((function(v){return truth(v)?v:(($self).profile.unlocked)($c);})($all_open))){out.push($c);}
} return out;}()));
($self._text)("char_page_caption",modulo("\u5df2\u89e3\u9501 %d/%d   %d/%d",[($len)($usable),($len)($roster),plus(($self).char_page,1),$pages]));
($self._text)("char_difficulty",modulo("\u5371\u9669 %d",($self).difficulty));
var $members = ($self).fusion_members;
($self._text)("char_roster_title",(truth($members)?modulo("\u878d\u5408 %d/%d  \u00b7  \u4e3b\u89d2 %s",[($len)($members),($E).MAX_FUSION,at(at(($T).CHARS,at($members,0)),0)]):"\u89d2\u8272\u540d\u518c"));
var $copies = method($members,"count",($self).sel_char);
($self._text)("char_fuse_text",(truth((compare(($len)($members),($E).MAX_FUSION) >= 0))?"\u878d\u5408\u5df2\u6ee1":(truth($copies)?"\u518d\u52a0\u4e00\u4e2a":"\u52a0\u5165\u878d\u5408")));
for (var _v281=iter(["char_remove","char_remove_text"]), _v282=0; _v282<_v281.length; _v282++) {
var $name = _v281[_v282];
($self._vis)($name,(compare($copies,0) > 0));
}
for (var _v284=iter(($range)(($L).CHAR_SLOTS)), _v285=0; _v285<_v284.length; _v285++) {
var $i = _v284[_v285];
var $on = (compare($i,($len)($entries)) < 0);
var _v283=[modulo("char_tile%d",$i),modulo("char_icon%d",$i),modulo("char_hit%d",$i)]; var $tile = _v283[0]; var $icon = _v283[1]; var $hit = _v283[2];
($self._vis)($icon,$on);
($self._vis)($hit,$on);
if(truth($on)){
var $cid = at(at($entries,$i),0);
var $skin = (truth((function(v){return truth(v)?v:(function(v){return truth(v)?(equal($cid,($self).sel_char)):v;})((!truth($members)));})((contains($members,$cid))))?"char_selected":(truth((equal($cid,($self).sel_char)))?"char_hover":"char_inset"));
($self._sprite)($tile,plus("textures/survivor/",$skin));
($self._sprite)($icon,plus(($art).CHARACTER_DIR,$cid));
($self._color)($icon,(truth((contains($usable,$cid)))?[1,1,1]:[0.35,0.35,0.35]));
}
}
($self._render_char_gear)(($self).sel_char);
for (var _v286=iter(["char_portrait","char_confirm","char_confirm_text"]), _v287=0; _v287<_v286.length; _v287++) {
var $name = _v286[_v287];
($self._vis)($name,($selected !== null));
}
if(truth(($selected === null))){
($self._text)("char_name","\u6682\u65e0\u89d2\u8272");
($self._text)("char_traits","");
return null;
}
var _v288=$selected; var $cid = _v288[0]; var $name = _v288[1]; var $_ = _v288[2]; var $_ = _v288[3]; var $weapons = _v288[4];
($self._sprite)("char_portrait",plus(($art).CHARACTER_DETAIL_DIR,$cid));
if(truth((!contains($usable,$cid)))){
var _v289=at(($progression).RULES,$cid); var $metric = _v289[0]; var $target = _v289[1]; var $hint = _v289[2];
var $lines = ["\u00a7e\u89e3\u9501\u6761\u4ef6",$hint];
if(truth((contains(($progression).LIFETIME,$metric)))){
method($lines,"append",modulo("\u00a77\u5f53\u524d\u8fdb\u5ea6  %d / %d",[method(attr(($self).profile,"values"),"get",$metric,0),$target]));
}
($self._text)("char_name",plus($name,"  \u00a77\u00b7 \u672a\u89e3\u9501"));
($self._text)("char_fuse_text","\u672a\u89e3\u9501");
($self._text)("char_confirm_text","\u5c1a\u672a\u89e3\u9501");
var _v290=invoke($L,"fit_character_traits",[$lines].concat(slicePy(at($RECTS,"char_traits"),2,null,null))); var $text = _v290[0]; var $scale = _v290[1];
($self._font)("char_traits",$scale);
($self._text)("char_traits",$text);
return null;
}
if(truth((contains($members,$cid)))){
var $place = plus(method($members,"index",$cid),1);
var $name = plus($name,(truth((equal($place,1)))?"  \u00a7a\u00b7 \u4e3b\u89d2":modulo("  \u00a7a\u00b7 \u878d\u5408 %d",$place)));
if(truth((compare($copies,1) > 0))){
var $name = plus($name,modulo(" \u00d7%d",$copies));
}
}
($self._text)("char_name",$name);
($self._text)("char_confirm_text",(truth($members)?"\u786e\u8ba4\u878d\u5408 >":(truth($weapons)?modulo("\u9009\u62e9\u6b66\u5668 (%d) >",$weapons):"\u8fdb\u5165\u6218\u6597 >")));
($self._render_character_traits)($cid,"char");
return null;
};
$survivor_main.prototype._render_character_traits=function($cid,$prefix){
var $self=this;
var $name = plus($prefix,"_traits");
var _v291=at($RECTS,$name); var $_ = _v291[0]; var $_ = _v291[1]; var $width = _v291[2]; var $height = _v291[3];
var _v292=($L.fit_character_traits)(($E.character_traits)($cid,true),$width,$height); var $text = _v292[0]; var $scale = _v292[1];
($self._font)($name,$scale);
($self._text)($name,$text);
return null;
};
$survivor_main.prototype._render_char_gear=function($cid){
var $self=this;
($self._clear_gear_hold)();
var $options = (truth($cid)?($E.starting_gear)($cid):[]);
var $count = ($L).CHAR_GEAR_SLOTS;
var $pages = ($max)(1,floorDiv((plus(($len)($options),$count) - 1),$count));
$self.char_gear_page = modulo(($self).char_gear_page,$pages);
var $offset = times(($self).char_gear_page,$count);
$self.char_gear_options = slicePy($options,$offset,plus($offset,$count),null);
($self._text)("char_gear",(truth((compare($pages,1) > 0))?modulo("\u8d77\u59cb\u88c5\u5907  %d/%d",[plus(($self).char_gear_page,1),$pages]):"\u8d77\u59cb\u88c5\u5907"));
var $hint_rect = (truth($options)?[156,232,76,20]:at(($L).CHAR_PICKER,"char_gear_hint"));
invoke($self,"_move",["char_gear_hint"].concat($hint_rect));
($self._vis)("char_gear_hint",(equal($pages,1)));
($self._text)("char_gear_hint",(truth($options)?"\u957f\u6309\u8be6\u60c5":"\u65e0\u81ea\u5e26\u88c5\u5907"));
for (var _v293=iter(["char_gear_prev","char_gear_next"]), _v294=0; _v294<_v293.length; _v294++) {
var $name = _v293[_v294];
($self._vis)($name,(compare($pages,1) > 0));
($self._vis)(plus($name,"_text"),(compare($pages,1) > 0));
}
for (var _v295=iter(($range)($count)), _v296=0; _v296<_v295.length; _v296++) {
var $i = _v295[_v296];
var $on = (compare($i,($len)(($self).char_gear_options)) < 0);
var $icon = modulo("char_gear_icon%d",$i);
($self._vis)($icon,$on);
($self._vis)(modulo("char_gear_hit%d",$i),$on);
if(truth($on)){
var $entry = at(($self).char_gear_options,$i);
($self._sprite)($icon,($art.starting_gear_texture)($entry));
}
}
return null;
};
$survivor_main.prototype._render_weapon_picker=function(){
var $self=this;
var $g = ($self).game;
var $opts = ($g.start_weapon_options)(($self).start_picks);
if(truth((!truth($opts)))){
return null;
}
var $random_selected = (compare(($self).wep_index,0) < 0);
var $conditional = ["start_prev","start_next","start_page","start_stat_labels","start_stats","start_weapon_extra","start_random_hint"];
($self._vis)("start_backdrop",true);
for (var _v297=iter(($L).START_PICKER), _v298=0; _v298<_v297.length; _v298++) {
var $name = _v297[_v298];
if(truth((!contains($conditional,$name)))){
($self._vis)($name,true);
}
}
($self._vis)("start_back_text",true);
($self._vis)("start_confirm_text",true);
($self._sprite)("start_portrait",plus(($art).CHARACTER_DETAIL_DIR,($g).char_id));
($self._text)("start_character_name",($g).char_name);
if(truth((equal(($len)(($g).character_ids),1)))){
($self._render_character_traits)(($g).char_id,"start");
} else {
var $names = [];
for (var _v299=iter(($enumerate)(($g).character_ids)), _v300=0; _v300<_v299.length; _v300++) {
var _v301=_v299[_v300]; var $index = _v301[0]; var $cid = _v301[1];
if(truth((!contains(slicePy(($g).character_ids,null,$index,null),$cid)))){
var $copies = method(($g).character_ids,"count",$cid);
method($names,"append",plus(at(at(($T).CHARS,$cid),0),(truth((compare($copies,1) > 0))?modulo(" \u00d7%d",$copies):"")));
}
}
var $lines = [modulo("\u00a7a\u878d\u5408\u6210\u5458  %d/%d",[($len)(($g).character_ids),($E).MAX_FUSION]),plus("\u4e3b\u89d2  ",at($names,0))];
method($lines,"extend",(function(){var out=[];for (var _v302=iter(($range)(1,($len)($names),3)), _v303=0; _v303<_v302.length; _v303++) {
var $i = _v302[_v303];
out.push(method("  \u00b7  ","join",slicePy($names,$i,plus($i,3),null)));
} return out;}()));
var _v304=at($RECTS,"start_traits"); var $_ = _v304[0]; var $_ = _v304[1]; var $width = _v304[2]; var $height = _v304[3];
var _v305=($L.fit_character_traits)($lines,$width,$height); var $text = _v305[0]; var $scale = _v305[1];
($self._font)("start_traits",$scale);
($self._text)("start_traits",$text);
}
var $gear = plus(($g.starting_gear)(),(function(){var out=[];for (var _v306=iter(($self).start_picks), _v307=0; _v307<_v306.length; _v307++) {
var $wid = _v306[_v307];
out.push(["fixed",$wid,($g.start_tier)($wid)]);
} return out;}()));
($self._text)("start_gear_label",(truth(($self).start_picks)?"\u5df2\u9009\u88c5\u5907":(truth($gear)?"\u81ea\u5e26\u88c5\u5907":"\u65e0\u81ea\u5e26\u88c5\u5907")));
for (var _v308=iter(($range)(($L).CHAR_GEAR_SLOTS)), _v309=0; _v309<_v308.length; _v309++) {
var $i = _v308[_v309];
var $icon = modulo("start_gear_icon%d",$i);
var $on = (compare($i,($len)($gear)) < 0);
($self._vis)(modulo("start_gear_slot%d",$i),$on);
($self._vis)($icon,$on);
if(truth($on)){
($self._sprite)($icon,($art.starting_gear_texture)(at($gear,$i)));
}
}
var $pages = floorDiv((plus(($len)($opts),($L).START_WEAPON_SLOTS) - 1),($L).START_WEAPON_SLOTS);
for (var _v310=iter(["start_prev","start_prev_text","start_next","start_next_text","start_page"]), _v311=0; _v311<_v310.length; _v311++) {
var $name = _v310[_v311];
($self._vis)($name,(compare($pages,1) > 0));
}
($self._text)("start_page",modulo("%d / %d",[plus(($self).wep_page,1),$pages]));
($self._text)("start_inventory_title",modulo("\u53ef\u9009\u6b66\u5668  \u00b7  %d \u79cd",($len)($opts)));
var $offset = times(($self).wep_page,($L).START_WEAPON_SLOTS);
var $weapon_ids = plus([null],slicePy($opts,$offset,plus($offset,($L).START_WEAPON_SLOTS),null));
var $selected = (truth($random_selected)?0:plus((($self).wep_index - $offset),1));
for (var _v317=iter(($range)(plus(($L).START_WEAPON_SLOTS,1))), _v318=0; _v318<_v317.length; _v318++) {
var $i = _v317[_v318];
var $on = (compare($i,($len)($weapon_ids)) < 0);
for (var _v312=iter($START_CHOICES), _v313=0; _v313<_v312.length; _v313++) {
var _v314=_v312[_v313]; var $prefix = _v314[0]; var $rect = _v314[1];
var $name = plus($prefix,($str)($i));
($self._vis)($name,$on);
if(truth($on)){
invoke($self,"_move",[$name].concat(($rect)($i,($len)($weapon_ids))));
}
}
if(truth((!truth($on)))){
continue;
}
var $wid = at($weapon_ids,$i);
if(truth(($wid === null))){
var _v315=["\u968f\u673a",($art.item_texture)("ender_eye")]; var $name = _v315[0]; var $texture = _v315[1];
} else {
var _v316=[at(at(($T).WEAPONS,$wid),0),($art.weapon_texture)($wid)]; var $name = _v316[0]; var $texture = _v316[1];
}
($self._text)(modulo("start_choice_name%d",$i),$name);
($self._sprite)(modulo("start_choice_icon%d",$i),$texture);
($self._sprite)(modulo("start_choice_slot%d",$i),(truth((equal($i,$selected)))?"textures/survivor/char_selected":"textures/survivor/char_inset"));
}
if(truth($random_selected)){
var _v319=["\u968f\u673a\u6b66\u5668","","",""]; var $name = _v319[0]; var $meta = _v319[1]; var $stats = _v319[2]; var $extra = _v319[3];
var $texture = ($art.item_texture)("ender_eye");
var $frame = "textures/survivor/char_inset";
} else {
var $wid = at($opts,($self).wep_index);
var $level = ($g.start_tier)($wid);
var $frame = ($art.weapon_level_frame)($level);
var _v320=($E.start_weapon_display)($wid,$level); var $name = _v320[0]; var $_ = _v320[1]; var $meta = _v320[2]; var $stats = _v320[3]; var $extra = _v320[4];
var $texture = ($art.weapon_texture)($wid);
var $meta = plus($meta,"  \u00b7  \u57fa\u7840\u5c5e\u6027");
}
($self._sprite)("start_weapon_frame",$frame);
($self._sprite)("start_weapon_icon",$texture);
($self._text)("start_weapon_name",$name);
($self._text)("start_weapon_meta",$meta);
($self._text)("start_stats",$stats);
($self._text)("start_weapon_extra",$extra);
($self._vis)("start_stat_labels",(!truth($random_selected)));
($self._vis)("start_stats",(!truth($random_selected)));
($self._vis)("start_random_hint",$random_selected);
($self._vis)("start_weapon_extra",($bool)($extra));
var $label = (truth($random_selected)?"\u968f\u673a\u5f00\u5c40 >":"\u786e\u8ba4\u5f00\u5c40 >");
if(truth((compare(plus(($len)(($self).start_picks),1),($min)(($g.start_choice_count)(),($g.weapon_slots_free)())) < 0))){
if(truth((function(v){return truth(v)?v:($g.start_weapon_options)(plus(($self).start_picks,[$wid]));})($random_selected))){
var $label = modulo("\u9009\u5b9a \u00b7 \u7ee7\u7eed\u9009\u7b2c %d \u628a >",plus(($len)(($self).start_picks),2));
}
}
($self._text)("start_confirm_text",$label);
return null;
};
$survivor_main.prototype._render_levelup=function(){
var $self=this;
var _v321=($upgrade_view.content)(($self).game); var $labels = _v321[0]; var $sprites = _v321[1]; var $hidden = _v321[2];
if(truth(($self).wave_award)){
put($labels,"up_hint",plus(plus(($self).wave_award,"   \u00a77/   "),at($labels,"up_hint")));
}
for (var _v322=iter($UP_ROWS), _v323=0; _v323<_v322.length; _v323++) {
var $name = _v322[_v323];
($self._vis)($name,(!contains($hidden,$name)));
}
for (var _v324=iter(method($labels,"items")), _v325=0; _v325<_v324.length; _v325++) {
var _v326=_v324[_v325]; var $name = _v326[0]; var $value = _v326[1];
($self._text)($name,$value);
}
for (var _v327=iter(method($sprites,"items")), _v328=0; _v328<_v327.length; _v328++) {
var _v329=_v327[_v328]; var $name = _v329[0]; var $texture = _v329[1];
($self._sprite)($name,$texture);
}
return null;
};
$survivor_main.prototype._shop_tab=function($secondary){
var $self=this;
if(truth((($self).shop_group === null))){
$self.shop_secondary = $secondary;
} else {
$self.shop_group = ($shop_view.cycle_set)(($self).game,($self).shop_group,(truth($secondary)?1:-1));
}
($self._render_shop)();
return null;
};
$survivor_main.prototype._toggle_shop_sets=function(){
var $self=this;
if(truth((($self).shop_group !== null))){
$self.shop_group = null;
} else {
var $wid = (truth((contains((($self).game).weapons,($self).shop_selected_weapon)))?(($self).shop_selected_weapon).wid:null);
var $groups = ($shop_view.active_sets)(($self).game,$wid);
$self.shop_group = (truth($groups)?at($groups,0):($shop_view.cycle_set)(($self).game));
}
($self._render_shop)();
return null;
};
$survivor_main.prototype._shop_inventory_page=function($weapons){
var $self=this;
if(truth($weapons)){
var $pages = ($shop_view.page_count)((($self).game).weapons,($shop_view).WEAPON_SLOTS);
$self.shop_weapon_page = modulo(plus(($self).shop_weapon_page,1),$pages);
$self.shop_selected_weapon = null;
} else {
var $pages = ($shop_view.page_count)(attr(($self).game,"items"),($shop_view).ITEM_SLOTS);
$self.item_page = modulo(plus(($self).item_page,1),$pages);
}
($self._render_shop)();
return null;
};
$survivor_main.prototype._render_shop=function(){
var $self=this;
var $g = ($self).game;
$self.shop_weapon_page = ($min)(($self).shop_weapon_page,(($shop_view.page_count)(($g).weapons,($shop_view).WEAPON_SLOTS) - 1));
if(truth((($self).shop_group !== null))){
$self.shop_group = ($shop_view.cycle_set)($g,($self).shop_group,0);
}
var _v330=($shop_view.content)($g,($self).shop_secondary,($self).item_page,($self).shop_weapon_page,(truth((compare(($self).msg_t,0) > 0))?($self).msg:""),($self).shop_selected_weapon,($self).shop_group); var $labels = _v330[0]; var $sprites = _v330[1]; var $hidden = _v330[2];
for (var _v331=iter(($shop_view.stat_rects)("shop",(function(v){return truth(v)?v:(($self).shop_group !== null);})(($self).shop_secondary))), _v332=0; _v332<_v331.length; _v332++) {
var _v333=_v331[_v332]; var $name = _v333[0]; var $rect = _v333[1];
invoke($self,"_move",[$name].concat($rect));
}
for (var _v334=iter($SHOP), _v335=0; _v335<_v334.length; _v335++) {
var $name = _v334[_v335];
($self._vis)($name,(!contains($hidden,$name)));
}
for (var _v336=iter(method($labels,"items")), _v337=0; _v337<_v336.length; _v337++) {
var _v338=_v336[_v337]; var $name = _v338[0]; var $value = _v338[1];
($self._text)($name,$value);
}
for (var _v339=iter(method($sprites,"items")), _v340=0; _v340<_v339.length; _v340++) {
var _v341=_v339[_v340]; var $name = _v341[0]; var $texture = _v341[1];
($self._sprite)($name,$texture);
}
for (var _v342=iter(($enumerate)(($g).shop)), _v343=0; _v343<_v342.length; _v343++) {
var _v344=_v342[_v343]; var $i = _v344[0]; var $offer = _v344[1];
($self._alpha)(modulo("shop_ico%d",$i),(truth(method($offer,"get","sold"))?0.35:1.0));
}
return null;
};
$survivor_main.prototype._render_pause=function(){
var $self=this;
($self._clear_pause_hold)();
var $g = ($self).game;
var _v345=(function(v){return truth(v)?v:[($g).cam_x,($g).cam_y];})(($self).display_camera); var $camera_x = _v345[0]; var $camera_y = _v345[1];
var $scale = ($battle_art).WORLD_SCALE;
($self._sprite)("floor",($art).ARENA_FLOOR);
($self._move)("floor",times((-$camera_x),$scale),times((-$camera_y),$scale),times(($g).map_w,$scale),times(($g).map_h,$scale));
var _v346=($pause_view.content)($g,($self).pause_secondary,($self).pause_item_page,($self).pause_weapon_page,($self).pause_rarity,($self).pause_mode,($self).damage_numbers,($self).target_fps,($self).measured_fps,($self).pause_group,($self).sound_volume); var $labels = _v346[0]; var $sprites = _v346[1]; var $hidden = _v346[2];
if(truth((function(v){return truth(v)?($self).frame_gaps:v;})((equal(($self).pause_mode,"settings"))))){
var $peak_ms = times(($max)((function(){var out=[];for (var _v347=iter(($self).frame_gaps), _v348=0; _v348<_v347.length; _v348++) {
var _v349=_v347[_v348]; var $_ = _v349[0]; var $gap = _v349[1];
out.push($gap);
} return out;}())),1000);
put($labels,"pause_message",modulo("\u8fd1 5 \u79d2\u6700\u957f\u5e27\u95f4\u9694   %.0f ms",$peak_ms));
method($hidden,"discard","pause_message");
}
for (var _v350=iter(($shop_view.stat_rects)("pause",(function(v){return truth(v)?v:(($self).pause_group !== null);})(($self).pause_secondary))), _v351=0; _v351<_v350.length; _v351++) {
var _v352=_v350[_v351]; var $name = _v352[0]; var $rect = _v352[1];
invoke($self,"_move",[$name].concat($rect));
}
for (var _v353=iter($PAUSE), _v354=0; _v354<_v353.length; _v354++) {
var $name = _v353[_v354];
($self._vis)($name,(!contains($hidden,$name)));
}
for (var _v355=iter(method($labels,"items")), _v356=0; _v356<_v355.length; _v356++) {
var _v357=_v355[_v356]; var $name = _v357[0]; var $value = _v357[1];
($self._text)($name,$value);
}
for (var _v358=iter(method($sprites,"items")), _v359=0; _v359<_v358.length; _v359++) {
var _v360=_v358[_v359]; var $name = _v360[0]; var $texture = _v360[1];
($self._sprite)($name,$texture);
}
for (var _v361=iter(($range)(($pause_view).SCENE_SLOTS)), _v362=0; _v362<_v361.length; _v362++) {
var $i = _v361[_v362];
var $name = modulo("pause_scene%d",$i);
if(truth((compare($i,($len)(($self).pause_scene)) < 0))){
($self._world_sprite)($name,at(($self).pause_scene,$i));
} else {
($self._vis)($name,false);
}
}
var _v363=($pause_view.route_rects)($g); var $progress = _v363[0]; var $marker = _v363[1];
invoke($self,"_move",["pause_progress"].concat($progress));
invoke($self,"_move",["pause_marker"].concat($marker));
return null;
};
$survivor_main.prototype._render_over=function(){
var $self=this;
var $g = ($self).game;
for (var _v364=iter($OVER), _v365=0; _v365<_v364.length; _v365++) {
var $n = _v364[_v365];
($self._vis)($n,true);
}
for (var _v366=iter(["menu_dim"]), _v367=0; _v367<_v366.length; _v367++) {
var $n = _v366[_v367];
($self._vis)($n,true);
}
var $offer = ($g.can_enter_endless)();
($self._vis)("btn_endless",$offer);
($self._vis)("btn_endless_text",$offer);
($self._text)("btn_quit_text",(truth($offer)?"\u7ed3\u675f\u672c\u5c40":"\u4e3b\u83dc\u5355"));
($self._text)("over_title",(truth(($g).endless)?"\u65e0\u5c3d\u6311\u6218\u7ed3\u675f":($g).reason));
var $wave = (truth(($g).endless)?modulo("\u65e0\u5c3d \u00b7 \u7b2c %d \u6ce2",($g).wave):modulo("\u7b2c %d/%d \u6ce2",[($g).wave,($g).total_waves]));
var $earned = (function(v){return truth(v)?v:"\u6682\u65e0";})(($rewards.describe)(($self).paid_tickets));
if(truth(($any)((($self).machine).owed))){
var $earned = plus($earned,modulo("\n\u80cc\u5305\u7a7a\u95f4\u4e0d\u8db3\uff0c\u5f85\u8865\u53d1 %d \u5f20",($sum)((($self).machine).owed)));
}
var $summary = "";
if(truth(($self).run_unlocks)){
var $names = method("\u3001","join",(function(){var out=[];for (var _v368=iter(slicePy(($self).run_unlocks,null,2,null)), _v369=0; _v369<_v368.length; _v369++) {
var $c = _v368[_v369];
out.push(at(at(($T).CHARS,$c),0));
} return out;}()));
var $summary = plus(plus("\n\u00a7a\u89e3\u9501  ",$names),(truth((compare(($len)(($self).run_unlocks),2) > 0))?modulo(" \u7b49 %d \u4f4d",($len)(($self).run_unlocks)):""));
}
($self._text)("over_info",plus(modulo("\u89d2\u8272\uff1a%s\n\u5230\u8fbe%s    \u7b49\u7ea7 %d    \u51fb\u6740 %d\n\u6750\u6599 %d\n\u672c\u5c40\u5956\u5238  %s",[($g).char_name,$wave,($g).level,($g).kills,($g).gold,(truth(($self).reward_retry)?($self).wave_award:$earned)]),$summary));
return null;
};
$survivor_main.prototype._world_sprite=function($name,$sprite){
var $self=this;
var _v370=$sprite; var $texture = _v370[0]; var $rect = _v370[1]; var $alpha = _v370[2];
invoke($self,"_move",[$name].concat($rect));
($self._sprite)($name,$texture);
($self._alpha)($name,$alpha);
($self._vis)($name,true);
return null;
};
$survivor_main.prototype._render_sprite_pool=function($prefix,$count,$sprites){
var $self=this;
for (var _v371=iter(($enumerate)(slicePy($sprites,null,$count,null))), _v372=0; _v372<_v371.length; _v372++) {
var _v373=_v371[_v372]; var $i = _v373[0]; var $sprite = _v373[1];
($self._world_sprite)(plus($prefix,($str)($i)),$sprite);
}
for (var _v374=iter(($range)(($len)($sprites),$count)), _v375=0; _v375<_v374.length; _v375++) {
var $i = _v374[_v375];
($self._vis)(plus($prefix,($str)($i)),false);
}
return null;
};
$survivor_main.prototype._render_ground=function($g,$view){
var $self=this;
var $visible = slicePy(($battle_art.ground_sprites)($g,$view),null,($L).GROUND_SLOTS,null);
var $sprites = ($dict)($visible);
var $retained = (function(){var out=[];for (var _v376=iter(($self).ground_slots), _v377=0; _v377<_v376.length; _v377++) {
var $owner = _v376[_v377];
if(truth((contains($sprites,$owner)))){out.push($owner);}
} return $set(out);}());
var $incoming = (function(){var out=[];for (var _v378=iter($visible), _v379=0; _v379<_v378.length; _v379++) {
var _v380=_v378[_v379]; var $owner = _v380[0]; var $sprite = _v380[1];
if(truth((!contains($retained,$owner)))){out.push([$owner,$sprite]);}
} return out;}());
for (var _v382=iter(($enumerate)(($self).ground_slots)), _v383=0; _v383<_v382.length; _v383++) {
var _v384=_v382[_v383]; var $i = _v384[0]; var $owner = _v384[1];
var $name = modulo("ground%d",$i);
if(truth((contains($retained,$owner)))){
($self._world_sprite)($name,at($sprites,$owner));
} else {
var _v381=($next)($incoming,[null,null]); var $owner = _v381[0]; var $sprite = _v381[1];
put(($self).ground_slots,$i,$owner);
if(truth(($sprite === null))){
($self._vis)($name,false);
} else {
($self._world_sprite)($name,$sprite);
}
}
}
return null;
};
$survivor_main.prototype._render=(function(_d0){return function($view){
var $self=this;
if ($view === undefined) $view = _d0;
var $g = ($self).game;
if(truth((!equal(($g).state,"wave")))){
return null;
}
$self.batch_visibility = true;
try{
($self._draw_battle)($g,(function(v){return truth(v)?v:($battle_art.BattleView)($g);})($view));
} finally {
$self.batch_visibility = false;
if(truth(($self).visibility_dirty)){
($self.UpdateScreen)(true);
$self.visibility_dirty = false;
}
}
return null;
};})(null);
$survivor_main.prototype._draw_battle=function($g,$view){
var $self=this;
var $world_scale = ($battle_art).WORLD_SCALE;
($self._sprite)("floor",($art).ARENA_FLOOR);
($self._move)("floor",times((-($view).cam_x),$world_scale),times((-($view).cam_y),$world_scale),times(($g).map_w,$world_scale),times(($g).map_h,$world_scale));
var _v385=($battle_art.combat_sprites)($g,$view); var $player = _v385[0]; var $weapons = _v385[1]; var $attacks = _v385[2]; var $impacts = _v385[3];
($self._world_sprite)("player",$player);
($self._render_sprite_pool)("battle_weapon",($L).BATTLE_WEAPON_SLOTS,$weapons);
($self._render_sprite_pool)("attack",($L).ATTACK_SLOTS,$attacks);
($self._render_sprite_pool)("impact",($L).IMPACT_SLOTS,$impacts);
($self._render_ground)($g,$view);
if(truth((!equal(($self).enemy_slot_frame,($self).frame)))){
var $order = ($g).enemies;
if(truth((compare(($len)($order),($L).ENEMY_SLOTS) > 0))){
var $order = slicePy(($sorted)($order,{"key":function($e){

return plus(Math.pow((($e).x - ($g).px),2),Math.pow((($e).y - ($g).py),2));
return null;
}}),null,($L).ENEMY_SLOTS,null);
}
var $selected = ($set)($order);
var $retained = method($selected,"intersection",($self).enemy_slots);
var $incoming = (function(){var out=[];for (var _v386=iter($order), _v387=0; _v387<_v386.length; _v387++) {
var $e = _v386[_v387];
if(truth((!contains($retained,$e)))){out.push($e);}
} return out;}());
for (var _v388=iter(($enumerate)(($self).enemy_slots)), _v389=0; _v389<_v388.length; _v389++) {
var _v390=_v388[_v389]; var $i = _v390[0]; var $owner = _v390[1];
if(truth((!contains($selected,$owner)))){
put(($self).enemy_slots,$i,($next)($incoming,null));
}
}
$self.enemy_slot_frame = ($self).frame;
}
var _v391=[((-($self).ox) / ($self).k),((-($self).oy) / ($self).k)]; var $left = _v391[0]; var $top = _v391[1];
var _v392=[(($L).DESIGN_W - $left),(($L).DESIGN_H - $top)]; var $right = _v392[0]; var $bottom = _v392[1];
for (var _v394=iter(($enumerate)(($self).enemy_slots)), _v395=0; _v395<_v394.length; _v395++) {
var _v396=_v394[_v395]; var $i = _v396[0]; var $e = _v396[1];
var $name = modulo("enemy%d",$i);
if(truth(($e === null))){
($self._vis)($name,false);
continue;
}
var _v393=($view.object_position)($e); var $sx = _v393[0]; var $sy = _v393[1];
var $half = times(($e).radius,0.95);
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare(($sy - $half),$bottom) > 0);})((compare(plus($sy,$half),$top) < 0));})((compare(($sx - $half),$right) > 0));})((compare(plus($sx,$half),$left) < 0)))){
($self._vis)($name,false);
continue;
}
($self._move)($name,($sx - $half),($sy - $half),times(2,$half),times(2,$half));
($self._vis)($name,true);
($self._sprite)($name,($art.mob_texture)(($e).eid));
var $tint = "normal";
if(truth((compare(($e).flash,0) > 0))){
var $tint = "flash";
} else {
if(truth(($e).boss)){
var $tint = "boss";
} else {
if(truth(($e).elite)){
var $tint = "elite";
}
}
}
($self._color)($name,at(($art).TINT,$tint),$tint);
}
($self._render_sprite_pool)("bullet",($L).BULLET_SLOTS,(function(){var out=[];for (var _v397=iter(slicePy(($g).bullets,null,($L).BULLET_SLOTS,null)), _v398=0; _v398<_v397.length; _v398++) {
var $b = _v397[_v398];
out.push(($battle_art.projectile_sprite)($g,$b,$view));
} return out;}()));
for (var _v400=iter(($range)(($L).DMG_SLOTS)), _v401=0; _v401<_v400.length; _v401++) {
var $i = _v400[_v401];
if(truth((function(v){return truth(v)?(compare($i,($len)(($g).texts)) < 0):v;})(($self).damage_numbers))){
var $t = at(($g).texts,$i);
var _v399=($view.object_position)($t); var $sx = _v399[0]; var $sy = _v399[1];
($self._move)(modulo("dmg%d",$i),($sx - 40),($sy - 9),80,18);
($self._vis)(modulo("dmg%d",$i),true);
($self._text)(modulo("dmg%d",$i),plus(($t).color,($t).text));
} else {
($self._vis)(modulo("dmg%d",$i),false);
}
}
return null;
};
$survivor_main.prototype._next_hotbar_page=function(){
var $self=this;
if(truth((function(v){return truth(v)?(!truth(($self).paused)):v;})((equal((($self).game).state,"wave"))))){
var $pages = ($shop_view.page_count)((($self).game).weapons,($L).HOTBAR_SLOTS);
$self.hotbar_page = modulo(plus(($self).hotbar_page,1),$pages);
($self._msg)(modulo("\u6b66\u5668\u680f  %d/%d",[plus(($self).hotbar_page,1),$pages]));
($self._render_hud)();
}
return null;
};
$survivor_main.prototype._render_hud=function(){
var $self=this;
var $g = ($self).game;
if(truth((equal(($g).state,"shop")))){
($self._text)("shop_notice",(truth((compare(($self).msg_t,0) > 0))?plus("\u00a7e",($self).msg):plus("\u00a7a",($self).wave_award)));
return null;
}
if(truth((contains(["home","lottery","catalog","levelup"],($g).state)))){
return null;
}
var $h = ($g.hud)();
($self._text)("wave_text",(truth(($g).endless)?modulo("\u65e0\u5c3d \u00b7 \u7b2c %d \u6ce2",($g).wave):modulo("\u7b2c %d/%d \u6ce2",[at($h,"wave"),at($h,"total")])));
($self._text)("time_text",modulo("%ds",($int)(($math.ceil)(at($h,"time")))));
($self._text)("mat_text",modulo("%d",at($h,"gold")));
var _v402=($L.xp_display)($h); var $xp_label = _v402[0]; var $fill_width = _v402[1];
($self._text)("lvl_text",$xp_label);
($self._text)("kill_text",modulo("\u51fb\u6740 %d",at($h,"kills")));
var $notice = "";
if(truth((compare(($self).msg_t,0) > 0))){
var $notice = ($self).msg;
} else {
if(truth((compare(($getattr)($g,"notice_t",0),0) > 0))){
var $notice = ($g).notice;
}
}
($self._text)("notice",$notice);
($self._vis)("notice",($bool)($notice));
var _v403=($L.hp_display)($h); var $hp_label = _v403[0]; var $hp_width = _v403[1];
($self._text)("hp_text",$hp_label);
for (var _v405=iter([["hp_fill",$hp_width],["xp_fill",$fill_width]]), _v406=0; _v406<_v405.length; _v406++) {
var _v407=_v405[_v406]; var $name = _v407[0]; var $width = _v407[1];
($self._vis)($name,(compare($width,0) > 0));
if(truth((compare($width,0) > 0))){
var _v404=at(($L).HUD,$name); var $x = _v404[0]; var $y = _v404[1]; var $_ = _v404[2]; var $height = _v404[3];
($self._move)($name,$x,$y,$width,$height);
}
}
var $pages = ($shop_view.page_count)(($g).weapons,($L).HOTBAR_SLOTS);
$self.hotbar_page = ($min)(($self).hotbar_page,($pages - 1));
($self._vis)("hotbar_next",(function(v){return truth(v)?(compare($pages,1) > 0):v;})((equal(($g).state,"wave"))));
for (var _v408=iter(($range)(($L).HOTBAR_SLOTS)), _v409=0; _v409<_v408.length; _v409++) {
var $i = _v408[_v409];
var $idx = plus(times(($self).hotbar_page,($L).HOTBAR_SLOTS),$i);
if(truth((compare($idx,($len)(($g).weapons)) < 0))){
var $wobj = at(($g).weapons,$idx);
($self._sprite)(modulo("weapon_slot%d",$i),($art.weapon_level_frame)(($wobj).lvl));
($self._vis)(modulo("weapon_ico%d",$i),true);
($self._sprite)(modulo("weapon_ico%d",$i),($art.weapon_texture)(($wobj).wid));
($self._text)(modulo("weapon_lv%d",$i),modulo("%d",($wobj).lvl));
($self._vis)(modulo("weapon_lv%d",$i),true);
} else {
($self._sprite)(modulo("weapon_slot%d",$i),"textures/survivor/slot");
($self._vis)(modulo("weapon_ico%d",$i),false);
($self._vis)(modulo("weapon_lv%d",$i),false);
}
}
return null;
};
return {"CATALOG_NAMES":$CATALOG_NAMES,
"CATALOG_SLOTS":$CATALOG_SLOTS,
"CHAR_CHILD_PATHS":$CHAR_CHILD_PATHS,
"CHAR_NAMES":$CHAR_NAMES,
"CLIENT_SYS":$CLIENT_SYS,
"CLOCK":$CLOCK,
"E":$E,
"FONT_BASE":$FONT_BASE,
"FRAME_CONFIG":$FRAME_CONFIG,
"HOME_NAMES":$HOME_NAMES,
"HUD_NAMES":$HUD_NAMES,
"L":$L,
"MENU_COMMON":$MENU_COMMON,
"MOD":$MOD,
"OVER":$OVER,
"PAGE_BY_STATE":$PAGE_BY_STATE,
"PAGE_NAMES":$PAGE_NAMES,
"PAUSE":$PAUSE,
"RECTS":$RECTS,
"SCALES":$SCALES,
"SHOP":$SHOP,
"SOUND_CONFIG":$SOUND_CONFIG,
"START_CHOICES":$START_CHOICES,
"START_NAMES":$START_NAMES,
"ScreenNode":$ScreenNode,
"T":$T,
"UP_ROWS":$UP_ROWS,
"VOLUMES":$VOLUMES,
"WORLD_NAMES":$WORLD_NAMES,
"_dbg":$_dbg,
"_hud_names":$_hud_names,
"_menu_names":$_menu_names,
"_names":$_names,
"_rects":$_rects,
"_world_names":$_world_names,
"art":$art,
"battle_art":$battle_art,
"catalog":$catalog,
"deque":$deque,
"factory":$factory,
"levelId":$levelId,
"pause_view":$pause_view,
"prize_view":$prize_view,
"progression":$progression,
"rewards":$rewards,
"shop_view":$shop_view,
"sound":$sound,
"stick_layout":$stick_layout,
"survivor_main":$survivor_main,
"upgrade_view":$upgrade_view};
}());
