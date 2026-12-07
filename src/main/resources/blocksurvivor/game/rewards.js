// Generated from rewards.py by tools/compile_game.py
M["rewards"]=(function(){
var $copy=M["copy"];
var $CONFIG = "survivor_supply_locker_v1";
var $TICKETS = ["\u94c1\u5238","\u91d1\u5238","\u94bb\u77f3\u5238"];
var $TICKET_IDS = ($tuple)((function(){var out=[];for (var _v1=iter(["iron","gold","diamond"]), _v2=0; _v2<_v1.length; _v2++) {
var $metal = _v1[_v2];
out.push(modulo("sheng_xcz:%s_ticket",$metal));
} return out;}()));
var $PRIZES = [["\u9762\u5305","bread","minecraft:bread"],["\u7164\u70ad","coal","minecraft:coal"],["\u7eff\u5b9d\u77f3","emerald","minecraft:emerald"],["\u94c1\u952d","iron_ingot","minecraft:iron_ingot"],["\u91d1\u82f9\u679c","apple_golden","minecraft:golden_apple"],["\u94bb\u77f3","diamond","minecraft:diamond"],["\u94dc\u952d","copper_ingot","minecraft:copper_ingot"],["\u91d1\u952d","gold_ingot","minecraft:gold_ingot"],["\u9752\u91d1\u77f3","dye_powder_blue","minecraft:lapis_lazuli"],["\u9644\u9b54\u4e4b\u74f6","experience_bottle","minecraft:experience_bottle"],["\u4e0b\u754c\u5408\u91d1\u788e\u7247","netherite_scrap","minecraft:netherite_scrap"],["\u4e0b\u754c\u5408\u91d1\u952d","netherite_ingot","minecraft:netherite_ingot"]];
var $POOLS = [[[0,40],[1,30],[6,20],[3,10]],[[7,40],[8,30],[2,20],[9,10]],[[5,45],[4,30],[10,20],[11,5]]];
var $RARITIES = ["\u00a7f\u666e\u901a","\u00a7a\u7a00\u6709","\u00a7d\u53f2\u8bd7"];
var $RANK = ($dict)((function(){var out=[];for (var _v7=iter($POOLS), _v8=0; _v8<_v7.length; _v8++) {
var $pool = _v7[_v8];
for (var _v3=iter(($enumerate)($pool)), _v4=0; _v4<_v3.length; _v4++) {
var _v5=_v3[_v4]; var $slot = _v5[0]; var _v6=_v5[1]; var $prize = _v6[0]; var $_ = _v6[1];
out.push([$prize,at([0,0,1,2],$slot)]);
}
} return out;}()));
var $roll=function($tier,$count,$rng){

var $picks = [];
for (var _v12=iter(($range)($count)), _v13=0; _v13<_v12.length; _v13++) {
var $_ = _v12[_v13];
var $value = ($rng.randrange)(100);
for (var _v9=iter(at($POOLS,$tier)), _v10=0; _v10<_v9.length; _v10++) {
var _v11=_v9[_v10]; var $prize = _v11[0]; var $weight = _v11[1];
if(truth((compare($value,$weight) < 0))){
method($picks,"append",$prize);
break;
}
var $value = ($value - $weight);
}
}
return $picks;
return null;
};
var $milestones=function($cleared,$kills,$difficulty){

return [plus($cleared,floorDiv($kills,100)),plus(floorDiv($cleared,5),(truth((compare($difficulty,3) >= 0))?floorDiv($cleared,5):0)),plus(plus(($int)((compare($cleared,20) >= 0)),floorDiv(($max)(0,($cleared - 20)),5)),(truth((compare($difficulty,5) >= 0))?floorDiv($cleared,10):0))];
return null;
};
var $describe=function($counts){

return method("  ","join",(function(){var out=[];for (var _v14=iter(($zip)($TICKETS,$counts)), _v15=0; _v15<_v14.length; _v15++) {
var _v16=_v14[_v15]; var $name = _v16[0]; var $n = _v16[1];
if(truth($n)){out.push(modulo("%s \u00d7%d",[$name,$n]));}
} return out;}()));
return null;
};
var $Locker=pyClass($object);
$Locker.prototype.__init__=function($config){
var $self=this;
$self.config = $config;
var $raw = (function(v){return truth(v)?v:mapping([]);})(($config.GetConfigData)($CONFIG,false));
var $padded=function($key){

var $values = method($raw,"get",$key,[]);
return slicePy(plus(($list)($values),times([0],($len)($PRIZES))),null,($len)($PRIZES),null);
return null;
};
$self.data = mapping([["earned",method($raw,"get","earned",method($raw,"get","tickets",[0,0,0]))],["stock",($padded)("stock")],["received",($padded)("received")],["last",method($raw,"get","last",[])],["receipt",method($raw,"get","receipt",0)],["order",method($raw,"get","order",[])]]);
return null;
};
$Locker.prototype.commit=function($data){
var $self=this;
if(truth((equal((($self).config.SetConfigData)($CONFIG,$data,false),false)))){
throw ($IOError)("supply locker write failed");
}
$self.data = $data;
return null;
};
$Locker.prototype.credit=function($counts){
var $self=this;
var $data = ($copy.deepcopy)(($self).data);
put($data,"earned",(function(){var out=[];for (var _v17=iter(($zip)(at($data,"earned"),$counts)), _v18=0; _v18<_v17.length; _v18++) {
var _v19=_v17[_v18]; var $a = _v19[0]; var $b = _v19[1];
out.push(plus($a,$b));
} return out;}()));
($self.commit)($data);
return null;
};
$Locker.prototype.order=function($tier,$count){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(!contains([1,10],$count));})((!contains([0,1,2],$tier)));})(at(($self).data,"order")))){
return false;
}
var $data = ($copy.deepcopy)(($self).data);
put($data,"order",[plus(at($data,"receipt"),1),$tier,$count]);
($self.commit)($data);
return true;
return null;
};
$Locker.prototype.settle=function($receipt,$picks){
var $self=this;
var $order = at(($self).data,"order");
if(truth((function(v){return truth(v)?v:(!equal($receipt,at($order,0)));})((!truth($order))))){
return false;
}
if(truth((function(v){return truth(v)?(function(v){return truth(v)?v:(function(){for (var _v20=iter($picks), _v21=0; _v21<_v20.length; _v21++) {
var $i = _v20[_v21];
if(truth((!contains(($dict)(at($POOLS,at($order,1))),$i))))return true;
} return false;}());})((!equal(($len)($picks),at($order,2)))):v;})($picks))){
return false;
}
var $data = ($copy.deepcopy)(($self).data);
put($data,"order",[]);
put($data,"receipt",$receipt);
if(truth($picks)){
put($data,"last",($list)($picks));
for (var _v22=iter($picks), _v23=0; _v23<_v22.length; _v23++) {
var $prize = _v22[_v23];
put(at($data,"stock"),$prize,plus(at(at($data,"stock"),$prize),1));
}
}
($self.commit)($data);
return true;
return null;
};
$Locker.prototype.confirm_delivery=function($index,$receipt){
var $self=this;
if(truth((function(v){return truth(v)?v:(function(v){return truth(v)?v:(!equal($receipt,plus(at(at(($self).data,"received"),$index),1)));})((compare(at(at(($self).data,"stock"),$index),1) < 0));})((!truth((compare(0,$index) <= 0 && compare($index,($len)($PRIZES)) < 0)))))){
return false;
}
var $data = ($copy.deepcopy)(($self).data);
put(at($data,"stock"),$index,(at(at($data,"stock"),$index) - 1));
put(at($data,"received"),$index,$receipt);
($self.commit)($data);
return true;
return null;
};
return {"CONFIG":$CONFIG,
"Locker":$Locker,
"POOLS":$POOLS,
"PRIZES":$PRIZES,
"RANK":$RANK,
"RARITIES":$RARITIES,
"TICKETS":$TICKETS,
"TICKET_IDS":$TICKET_IDS,
"describe":$describe,
"milestones":$milestones,
"roll":$roll};
}());
