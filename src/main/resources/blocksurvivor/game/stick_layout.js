// Generated from stick_layout.py by tools/compile_game.py
M["stick_layout"]=(function(){
var $L=M["layout"];
var $CONFIG = "survivor_joystick_v1";
var $DEFAULT = [66,476,100];
var $EDITOR_TOP = 80;
var $BUTTONS = ["stick_smaller","stick_larger","stick_reset","stick_cancel","stick_save"];
var $EDITOR = mapping([["stick_toolbar",[10,8,940,64]],["stick_instruction",[24,20,300,32]],["stick_scale",[330,24,93,28]]]);
for (var _v1=iter(($enumerate)($BUTTONS)), _v2=0; _v2<_v1.length; _v2++) {
var _v3=_v1[_v2]; var $i = _v3[0]; var $name = _v3[1];
var $width = at([68,68,126,104,106],$i);
var $x = at([426,502,578,712,824],$i);
put($EDITOR,$name,[$x,17,$width,44]);
put($EDITOR,plus($name,"_text"),invoke($L,"button_label_rect",[].concat(at($EDITOR,$name))));
}
var $placement=function($x,$y,$percent){

var $percent = ($min)(160,($max)(60,($int)($percent)));
var $radius = (times(at(at(($L).HUD,"stick_base"),2),$percent) / 200.0);
var $x = ($min)(((($L).DESIGN_W - $radius) - 4),($max)(plus($radius,4),$x));
var $bottom = ($L).DESIGN_H;
var _v4=at(($L).HUD,"hotbar_next"); var $next_x = _v4[0]; var $_ = _v4[1]; var $next_width = _v4[2]; var $_ = _v4[3];
for (var _v5=iter([[at(($L).HUD,"hotbar_x"),plus($next_x,$next_width),at(($L).HUD,"hotbar_y")],[at(at(($L).HUD,"btn_pause"),0),($L).DESIGN_W,at(at(($L).HUD,"btn_pause"),1)]]), _v6=0; _v6<_v5.length; _v6++) {
var _v7=_v5[_v6]; var $left = _v7[0]; var $right = _v7[1]; var $top = _v7[2];
if(truth((compare((($left - $radius) - 16),$x) < 0 && compare($x,plus(plus($right,$radius),16)) < 0))){
var $bottom = ($min)($bottom,($top - 16));
}
}
var $y = ($min)((($bottom - $radius) - 4),($max)(plus($EDITOR_TOP,$radius),$y));
return [$x,$y,$percent];
return null;
};
var $load=function($saved){

if(truth(($isinstance)($saved,$dict))){
try{
return ($placement)(($int)(at($saved,"x")),($int)(at($saved,"y")),($int)(at($saved,"size")));
} catch(_error){

}
}
return $DEFAULT;
return null;
};
return {"BUTTONS":$BUTTONS,
"CONFIG":$CONFIG,
"DEFAULT":$DEFAULT,
"EDITOR":$EDITOR,
"EDITOR_TOP":$EDITOR_TOP,
"L":$L,
"load":$load,
"placement":$placement};
}());
