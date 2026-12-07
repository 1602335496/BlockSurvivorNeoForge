// Generated from sound.py by tools/compile_game.py
M["sound"]=(function(){
var $random=M["random"];
var $CUES = [["victory","random.levelup","result",0.75,1.22],["defeat","game.player.die","result",0.65,0.86],["hurt","game.player.hurt","player",0.6,1.0],["shield","item.shield.block","player",0.46,1.12],["level","random.levelup","level",0.53,1.25],["wave","note.bell","wave",0.55,0.88],["clear","note.chime","wave",0.52,1.19],["combine","random.anvil_use","menu",0.31,1.32],["upgrade","note.pling","menu",0.48,1.38],["trade","random.orb","menu",0.38,0.9],["reject","note.bass","menu",0.37,0.65],["select","random.click","menu",0.29,1.12],["crate","ui.cartography_table.take_result","loot",0.47,0.94],["apple","random.eat","loot",0.4,1.28],["blast","random.explode","impact",0.3,1.42],["tree","dig.wood","impact",0.48,0.84],["critical","game.player.attack.critical","impact",0.47,1.18],["material","random.pop","loot",0.31,1.55],["jab","game.player.attack.nodamage","weapon",0.43,0.9],["sweep","mob.irongolem.throw","weapon",0.3,1.55],["thrust","item.trident.throw","weapon",0.35,1.56],["slam","tile.piston.out","weapon",0.39,0.73],["amber","firework.blast","weapon",0.33,1.7],["scatter","firework.large_blast","weapon",0.37,1.25],["rocket","firework.launch","weapon",0.36,0.92],["arrow","crossbow.shoot","weapon",0.4,1.11],["throw","random.bow","weapon",0.32,1.36],["stone","mob.snowgolem.shoot","weapon",0.39,0.85],["ember","mob.blaze.shoot","weapon",0.3,1.3],["frost","random.glass","weapon",0.25,1.62],["arcane","mob.shulker.shoot","weapon",0.32,1.6],["hit","game.player.attack.strong","impact",0.32,1.17]];
var $COOLDOWN = mapping([["weapon",0.11],["impact",0.14],["loot",0.15],["player",0.2],["menu",0.08],["result",0.25],["wave",0.3],["level",0.4]]);
var $SoundPlayer=pyClass($object);
$SoundPlayer.prototype.__init__=function($component,$player,$log){
var $self=this;
$self.component = $component;
$self.player = $player;
$self.log = $log;
$self.ready = mapping([]);
$self.reported = ($set)();
$self.random = ($random.Random)();
return null;
};
$SoundPlayer.prototype.play=function($events,$now,$volume){
var $self=this;
if(truth((!truth($events)))){
return null;
}
if(truth((function(v){return truth(v)?$volume:v;})(($self).component))){
var $played = 0;
for (var _v1=iter($CUES), _v2=0; _v2<_v1.length; _v2++) {
var _v3=_v1[_v2]; var $cue = _v3[0]; var $sound = _v3[1]; var $group = _v3[2]; var $gain = _v3[3]; var $pitch = _v3[4];
if(truth((function(v){return truth(v)?v:(compare($now,method(($self).ready,"get",$group,0)) < 0);})((!contains($events,$cue))))){
continue;
}
put(($self).ready,$group,plus($now,at($COOLDOWN,$group)));
try{
var $result = (($self).component.PlayCustomMusic)($sound,[0,0,0],(times($gain,$volume) / 100.0),times($pitch,(($self).random.uniform)(0.96,1.04)),false,($self).player);
if(truth((!contains(($self).reported,$cue)))){
($self.log)(modulo("sound %s %s: %s",[$cue,$sound,$result]));
method(($self).reported,"add",$cue);
}
} catch($e){
if(truth((!contains(($self).reported,$cue)))){
($self.log)(modulo("sound %s failed: %s",[$cue,$e]));
method(($self).reported,"add",$cue);
}
}
var $played = plus($played,1);
if(truth((function(v){return truth(v)?v:(equal($group,"result"));})((equal($played,3))))){
break;
}
}
}
method($events,"clear");
return null;
};
return {"COOLDOWN":$COOLDOWN,
"CUES":$CUES,
"SoundPlayer":$SoundPlayer};
}());
