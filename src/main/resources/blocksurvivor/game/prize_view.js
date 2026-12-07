// Generated from prize_view.py by tools/compile_game.py
M["prize_view"]=(function(){
var $art=M["art"];
var $rewards=M["rewards"];
var $Element=M["shop_view"].Element;
var $TEX=M["shop_view"].TEX;
var $layout=function(){

var $parts = [];
var $image=(function(_d0,_d1){return function($name,$rect,$texture,$layer,$border){
if ($layer === undefined) $layer = _d0;
if ($border === undefined) $border = _d1;
method($parts,"append",($Element)($name,"image",$rect,$texture,$layer,1,"",$border));
return null;
};})(42,0);
var $label=(function(_d0,_d1){return function($name,$rect,$scale,$align){
if ($scale === undefined) $scale = _d0;
if ($align === undefined) $align = _d1;
var _v1=$rect; var $x = _v1[0]; var $y = _v1[1]; var $w = _v1[2]; var $h = _v1[3];
var $inset = ($max)(0,(($h - times($scale,10)) / 2));
method($parts,"append",($Element)($name,"label",[$x,plus($y,$inset),$w,($h - $inset)],"",46,$scale,$align,0));
return null;
};})(1.3,"center");
var $button=(function(_d0){return function($name,$rect,$skin){
if ($skin === undefined) $skin = _d0;
method($parts,"append",($Element)($name,"button",$rect,$skin,43,1,"",4));
return null;
};})("char_button");
var $caption=(function(_d0){return function($name,$rect,$skin){
if ($skin === undefined) $skin = _d0;
($button)($name,$rect,$skin);
($label)(plus($name,"_text"),$rect);
return null;
};})("char_button");
($caption)("draw_back",[27,20,102,36]);
($label)("draw_title",[204,14,552,52],2.55);
($image)("draw_machine",[26,76,550,432],plus($TEX,"char_toolbar"),41,4);
($image)("draw_locker",[591,76,343,432],plus($TEX,"char_stone"),41,4);
for (var _v2=iter(($range)(3)), _v3=0; _v3<_v2.length; _v3++) {
var $i = _v2[_v3];
var $x = plus(51,times($i,170));
($caption)(modulo("draw_ticket%d",$i),[$x,94,159,37]);
($image)(modulo("draw_frame%d",$i),[plus($x,14),154,131,125],plus($TEX,"tier0"),42,3);
($image)(modulo("draw_reel%d",$i),[plus($x,42),179,76,76],($art).GOLD_ICON,44);
}
($label)("draw_message",[42,286,517,32],1.65);
($label)("draw_odds",[42,317,517,24],1.1);
($caption)("draw_one",[52,350,239,44],"char_go");
($caption)("draw_ten",[306,350,243,44],"char_go");
($label)("draw_receipt",[52,401,495,27],1.12,"left");
for (var _v4=iter(($range)(10)), _v5=0; _v5<_v4.length; _v5++) {
var $i = _v4[_v5];
var $x = plus(51,times(50,$i));
($image)(modulo("draw_rframe%d",$i),[$x,437,45,45],plus($TEX,"tier0"),42,3);
($image)(modulo("draw_result%d",$i),[plus($x,6),443,33,33],($art).GOLD_ICON,44);
}
($label)("draw_bag_title",[607,86,312,39],1.85);
($label)("draw_bag_hint",[602,123,322,25],1.08);
for (var _v7=iter(($enumerate)(at(($rewards).POOLS,0))), _v8=0; _v8<_v7.length; _v8++) {
var _v9=_v7[_v8]; var $i = _v9[0]; var _v10=_v9[1]; var $prize = _v10[0]; var $_ = _v10[1];
var $ico = at(at(($rewards).PRIZES,$prize),1);
var _v6=[plus(605,times(modulo($i,2),158)),plus(172,times(floorDiv($i,2),110))]; var $x = _v6[0]; var $y = _v6[1];
($button)(modulo("draw_pack%d",$i),[$x,$y,152,79],"char_inset");
($image)(modulo("draw_bag_icon%d",$i),[plus($x,7),plus($y,13),35,35],($art.item_texture)($ico),44);
($label)(modulo("draw_count%d",$i),[plus($x,44),plus($y,7),106,30],1.18,"left");
($label)(modulo("draw_effect%d",$i),[plus($x,6),plus($y,49),140,23],1.06);
}
($label)("draw_packed",[604,434,318,44],1.38);
return $parts;
return null;
};
var $ELEMENTS = ($layout)();
var $Machine=pyClass($object);
$Machine.prototype.__init__=function($screen,$config_factory,$log){
var $self=this;
$self.ui = $screen;
$self.config_factory = $config_factory;
$self.log = $log;
$self.locker = null;
$self.counts = null;
$self.owed = [0,0,0];
$self.sync_time = 0;
$self.tier = 0;
$self.origin = "home";
$self.spin = null;
$self.message = "";
$self.queue = [];
$self.pending = null;
$self.delivery = "";
return null;
};
$Machine.prototype.transact=function($action){
var $self=this;
try{
if(truth((($self).locker === null))){
$self.locker = ($rewards.Locker)(($self.config_factory)());
}
return [true,($action)(($self).locker)];
} catch($error){
($self.log)(modulo("reward storage: %s",$error));
$self.message = "\u5956\u52b1\u5b58\u6863\u6682\u4e0d\u53ef\u7528\uff0c\u8bf7\u91cd\u8bd5";
return [false,null];
}
return null;
};
$Machine.prototype.open=function(){
var $self=this;
var $g = (($self).ui).game;
if(truth((!contains(["home","over"],($g).state)))){
return null;
}
$self.origin = ($g).state;
$self.message = "";
$self.delivery = "";
$self.counts = null;
$self.spin = null;
$g.state = "lottery";
($self.sync)();
method(($g).sound_events,"add","select");
return null;
};
$Machine.prototype.back=function(){
var $self=this;
if(truth((equal(((($self).ui).game).state,"lottery")))){
$self.spin = null;
$self.queue = [];
$self.pending = null;
(($self).ui).game.state = ($self).origin;
}
return null;
};
$Machine.prototype.select=function($tier){
var $self=this;
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(function(v){return truth(v)?(!truth(at((($self).locker).data,"order"))):v;})(($self).locker):v;})((equal(((($self).ui).game).state,"lottery"))):v;})((($self).spin === null)))){
$self.tier = $tier;
$self.message = "";
($self.render)();
}
return null;
};
$Machine.prototype.sync=function(){
var $self=this;
$self.sync_time = 0;
var _v11=($self.transact)(function($locker){

return ($locker).data;
return null;
}); var $ok = _v11[0]; var $data = _v11[1];
if(truth($ok)){
try{
(($self).ui.request_tickets)(at($data,"earned"),at($data,"order"));
} catch($error){
($self.log)(modulo("ticket sync: %s",$error));
}
}
return null;
};
$Machine.prototype.balance=function($event){
var $self=this;
if(truth((($self).locker === null))){
return null;
}
if(truth(method($event,"get","error"))){
$self.message = "\u80cc\u5305\u540c\u6b65\u4e2d\uff0c\u8bf7\u7a0d\u5019";
} else {
var $order = at((($self).locker).data,"order");
$self.counts = at($event,"counts");
$self.owed = at($event,"owed");
if(truth((function(v){return truth(v)?(equal(at($event,"receipt"),at($order,0))):v;})($order))){
var $picks = at($event,"picks");
var _v12=($self.transact)(function($locker){

return ($locker.settle)(at($order,0),$picks);
return null;
}); var $ok = _v12[0]; var $settled = _v12[1];
if(truth((function(v){return truth(v)?(function(v){return truth(v)?(equal(((($self).ui).game).state,"lottery")):v;})($settled):v;})($ok))){
$self.tier = at($order,1);
if(truth($picks)){
$self.spin = 0.0;
$self.featured = ($max)($picks,{"key":attr(($rewards).RANK,"get")});
$self.stops = 0;
$self.message = "\u8f6c\u8f6e\u542f\u52a8";
method(((($self).ui).game).sound_events,"add","trade");
} else {
$self.message = modulo("\u80cc\u5305\u91cc\u7684%s\u4e0d\u8db3\uff0c\u9700\u8981 %d \u5f20",[at(($rewards).TICKETS,($self).tier),at($order,2)]);
method(((($self).ui).game).sound_events,"add","reject");
}
}
}
}
if(truth((function(v){return truth(v)?(equal((($self).ui).page,"lottery_page")):v;})((equal(((($self).ui).game).state,"lottery"))))){
($self.render)();
} else {
if(truth((function(v){return truth(v)?(equal((($self).ui).page,"over_page")):v;})((equal(((($self).ui).game).state,"over"))))){
(($self).ui._render_over)();
}
}
return null;
};
$Machine.prototype.draw=function($count){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(!equal(((($self).ui).game).state,"lottery"));})(($self).queue);})(($self).pending);})((($self).spin !== null)))){
return null;
}
var _v13=($self.transact)(function($locker){

return ($locker.order)(($self).tier,$count);
return null;
}); var $ok = _v13[0]; var $created = _v13[1];
if(truth((function(v){return truth(v)?$created:v;})($ok))){
$self.message = "\u6b63\u5728\u6838\u5bf9\u80cc\u5305\u5956\u5238";
($self.sync)();
}
($self.render)();
return null;
};
$Machine.prototype.claim=function($index){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(!equal(((($self).ui).game).state,"lottery"));})(($self).pending);})((($self).spin !== null)))){
return null;
}
if(truth((function(v){return truth(v)?v:(!truth(at(at((($self).locker).data,"stock"),$index)));})((!truth(($self).locker))))){
$self.delivery = "\u6682\u65e0\u53ef\u9886\u53d6\u7684\u7269\u54c1";
} else {
var $receipt = plus(at(at((($self).locker).data,"received"),$index),1);
$self.pending = [$index,$receipt];
$self.wait = 0;
$self.delivery = "\u6b63\u5728\u653e\u5165 MC \u80cc\u5305";
try{
(($self).ui.request_prize)($index,$receipt);
} catch($error){
($self.log)(modulo("request prize: %s",$error));
$self.pending = null;
$self.queue = [];
$self.delivery = "\u9886\u53d6\u672a\u786e\u8ba4\uff0c\u70b9\u51fb\u7269\u54c1\u91cd\u8bd5";
}
}
($self.render)();
return null;
};
$Machine.prototype.delivered=function($event){
var $self=this;
var _v14=[method($event,"get","index"),method($event,"get","receipt")]; var $index = _v14[0]; var $receipt = _v14[1];
if(truth((!equal(($self).pending,[$index,$receipt])))){
return null;
}
$self.pending = null;
if(truth((equal(method($event,"get","result"),"ok")))){
var _v15=($self.transact)(function($locker){

return ($locker.confirm_delivery)($index,$receipt);
return null;
}); var $ok = _v15[0]; var $saved = _v15[1];
if(truth((function(v){return truth(v)?$saved:v;})($ok))){
$self.delivery = modulo("%s\u5df2\u653e\u5165 MC \u80cc\u5305",at(at(($rewards).PRIZES,$index),0));
} else {
$self.queue = [];
$self.delivery = "\u9886\u53d6\u8bb0\u5f55\u5f85\u540c\u6b65\uff0c\u70b9\u51fb\u91cd\u8bd5";
}
} else {
$self.queue = [];
$self.delivery = (truth((equal(method($event,"get","result"),"full")))?"\u80cc\u5305\u5df2\u6ee1\uff0c\u817e\u51fa\u7a7a\u95f4\u540e\u518d\u9886\u53d6":"\u9886\u53d6\u672a\u786e\u8ba4\uff0c\u70b9\u51fb\u7269\u54c1\u91cd\u8bd5");
}
if(truth((equal(((($self).ui).game).state,"lottery")))){
($self.render)();
}
return null;
};
$Machine.prototype.tick=function($dt){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?at((($self).locker).data,"order"):v;})(($self).locker);})((($self).counts === null)))){
$self.sync_time = plus(($self).sync_time,$dt);
if(truth((compare(($self).sync_time,3) >= 0))){
($self.sync)();
}
}
if(truth((($self).spin === null))){
if(truth(($self).pending)){
$self.wait = plus(($self).wait,$dt);
if(truth((compare(($self).wait,6) > 0))){
$self.queue = [];
$self.pending = null;
$self.delivery = "\u9886\u53d6\u672a\u786e\u8ba4\uff0c\u70b9\u51fb\u7269\u54c1\u91cd\u8bd5";
($self.render)();
}
} else {
if(truth(($self).queue)){
($self.claim)(method(($self).queue,"pop",0));
}
}
return null;
}
$self.spin = plus(($self).spin,$dt);
var $stops = ($sum)((function(){var out=[];for (var _v16=iter([0.58,1.02,1.48]), _v17=0; _v17<_v16.length; _v17++) {
var $t = _v16[_v17];
out.push((compare(($self).spin,$t) >= 0));
} return out;}()));
if(truth((!equal($stops,($self).stops)))){
method(((($self).ui).game).sound_events,"add",(truth((compare($stops,3) < 0))?"select":"level"));
}
$self.stops = $stops;
if(truth((equal($stops,3)))){
$self.spin = null;
$self.queue = ($list)(at((($self).locker).data,"last"));
$self.message = modulo("%s  %s",[at(($rewards).RARITIES,at(($rewards).RANK,($self).featured)),at(at(($rewards).PRIZES,($self).featured),0)]);
($self.render)();
} else {
($self.reels)();
}
return null;
};
$Machine.prototype.reels=function(){
var $self=this;
var $last = (truth(($self).locker)?at((($self).locker).data,"last"):[]);
var $pool = (function(){var out=[];for (var _v18=iter(at(($rewards).POOLS,($self).tier)), _v19=0; _v19<_v18.length; _v19++) {
var _v20=_v18[_v19]; var $idx = _v20[0]; var $_ = _v20[1];
out.push($idx);
} return out;}());
for (var _v23=iter(($range)(3)), _v24=0; _v24<_v23.length; _v24++) {
var $i = _v23[_v24];
var $offset = 0;
if(truth((($self).spin !== null))){
if(truth((compare($i,($self).stops) < 0))){
var $index = ($self).featured;
} else {
var $phase = times(($self).spin,(8.5 - times($i,0.8)));
var $offset = (($int)(times(34,modulo($phase,1))) - 17);
var $index = at($pool,modulo(plus(($int)($phase),$i),($len)($pool)));
}
} else {
if(truth((function(v){return truth(v)?(function(){for (var _v21=iter($last), _v22=0; _v22<_v21.length; _v22++) {
var $p = _v21[_v22];
if(!truth((contains($pool,$p))))return false;
} return true;}()):v;})($last))){
var $index = ($max)($last,{"key":attr(($rewards).RANK,"get")});
} else {
var $index = at($pool,$i);
}
}
(($self).ui._sprite)(modulo("draw_reel%d",$i),($art.item_texture)(at(at(($rewards).PRIZES,$index),1)));
(($self).ui._move)(modulo("draw_reel%d",$i),plus(93,times($i,170)),plus(179,$offset),76,76);
(($self).ui._sprite)(modulo("draw_frame%d",$i),plus($TEX,modulo("tier%d",at(($rewards).RANK,$index))));
}
return null;
};
$Machine.prototype.render=function(){
var $self=this;
var $u = ($self).ui;
for (var _v25=iter($ELEMENTS), _v26=0; _v26<_v25.length; _v26++) {
var $part = _v25[_v26];
($u._vis)(($part).name,true);
}
($u._vis)("draw_backdrop",true);
var $data = (truth(($self).locker)?(($self).locker).data:mapping([["stock",times([0],($len)(($rewards).PRIZES))],["last",[]],["order",[]]]));
($u._text)("draw_title","\u7ea2\u77f3\u62bd\u5956\u673a");
($u._text)("draw_back_text","< \u8fd4\u56de");
($u._text)("draw_bag_title",plus(at(($rewards).TICKETS,($self).tier),"\u5956\u6c60"));
($u._text)("draw_bag_hint","\u62bd\u4e2d\u5373\u53d1\u653e \u00b7 \u70b9\u51fb\u7269\u54c1\u8865\u9886");
for (var _v27=iter(($enumerate)(($rewards).TICKETS)), _v28=0; _v28<_v27.length; _v28++) {
var _v29=_v27[_v28]; var $i = _v29[0]; var $name = _v29[1];
var $prefix = (truth((equal($i,($self).tier)))?"\u00a7a> ":"\u00a77");
($u._text)(modulo("draw_ticket%d_text",$i),modulo("%s%s \u00d7%s",[$prefix,$name,(truth((($self).counts !== null))?at(($self).counts,$i):"\u2026")]));
}
($u._text)("draw_message",(function(v){return truth(v)?v:"\u9009\u62e9\u5956\u5238\uff0c\u542f\u52a8\u8f6c\u8f6e";})(($self).message));
($u._text)("draw_odds",plus("\u6d88\u8017 MC \u80cc\u5305\u4e2d\u7684",at(($rewards).TICKETS,($self).tier)));
for (var _v30=iter([["draw_one",1,"\u5355\u62bd"],["draw_ten",10,"\u5341\u8fde\u62bd"]]), _v31=0; _v31<_v30.length; _v31++) {
var _v32=_v30[_v31]; var $name = _v32[0]; var $cost = _v32[1]; var $label = _v32[2];
var $prefix = (truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(function(v){return truth(v)?v:(compare(at(($self).counts,($self).tier),$cost) < 0);})((($self).counts === null));})(at($data,"order"));})(($self).queue);})(($self).pending);})((($self).spin !== null)))?"\u00a77":"\u00a7f");
($u._text)(plus($name,"_text"),modulo("%s%s \u00b7 %d \u5f20",[$prefix,$label,$cost]));
}
var $last = (truth((($self).spin === null))?at($data,"last"):[]);
($u._text)("draw_receipt",(truth($last)?modulo("\u6700\u8fd1\u4e00\u6b21 \u00b7 \u62bd\u4e2d %d \u4ef6\u539f\u7248\u7269\u54c1",($len)($last)):(truth((($self).spin !== null))?"\u8f6c\u8f6e\u505c\u7a33\u540e\u63ed\u6653":"\u5bf9\u5c40\u7ed3\u7b97\u83b7\u5f97\u5b9e\u7269\u5956\u5238\uff0c\u4e5f\u53ef\u4ece\u521b\u9020\u680f\u62ff\u53d6")));
for (var _v33=iter(($range)(10)), _v34=0; _v34<_v33.length; _v34++) {
var $i = _v33[_v34];
($u._vis)(modulo("draw_result%d",$i),(compare($i,($len)($last)) < 0));
($u._vis)(modulo("draw_rframe%d",$i),(compare($i,($len)($last)) < 0));
if(truth((compare($i,($len)($last)) < 0))){
var $prize = at($last,$i);
($u._sprite)(modulo("draw_result%d",$i),($art.item_texture)(at(at(($rewards).PRIZES,$prize),1)));
($u._sprite)(modulo("draw_rframe%d",$i),plus($TEX,modulo("tier%d",at(($rewards).RANK,$prize))));
}
}
for (var _v36=iter(($enumerate)(at(($rewards).POOLS,($self).tier))), _v37=0; _v37<_v36.length; _v37++) {
var _v38=_v36[_v37]; var $slot = _v38[0]; var _v39=_v38[1]; var $prize = _v39[0]; var $chance = _v39[1];
var _v35=at(($rewards).PRIZES,$prize); var $name = _v35[0]; var $icon = _v35[1]; var $_ = _v35[2];
var $shown = (at(at($data,"stock"),$prize) - (truth((($self).spin !== null))?method(at($data,"last"),"count",$prize):0));
($u._sprite)(modulo("draw_bag_icon%d",$slot),($art.item_texture)($icon));
($u._text)(modulo("draw_count%d",$slot),$name);
($u._text)(modulo("draw_effect%d",$slot),modulo("%d%% \u00b7 %s",[$chance,(truth($shown)?modulo("\u00a7a\u5f85\u9886 %d",$shown):"\u5f85\u9886 0")]));
}
var $hint = (truth(($any)(($self).owed))?modulo("\u80cc\u5305\u7a7a\u95f4\u4e0d\u8db3\uff0c\u5c1a\u6709 %d \u5f20\u5238\u5f85\u53d1",($sum)(($self).owed)):"\u5956\u54c1\u53ef\u5728\u5f53\u524d MC \u4e16\u754c\u4f7f\u7528");
($u._text)("draw_packed",(function(v){return truth(v)?v:$hint;})(($self).delivery));
($self.reels)();
return null;
};
return {"ELEMENTS":$ELEMENTS,
"Element":$Element,
"Machine":$Machine,
"TEX":$TEX,
"art":$art,
"layout":$layout,
"rewards":$rewards};
}());
