// Generated from attributes.py by tools/compile_game.py
M["attributes"]=(function(){
var $PRIMARY = [["stat_max_hp","\u6700\u5927\u751f\u547d\u503c","int"],["stat_hp_regeneration","\u751f\u547d\u518d\u751f","int"],["stat_lifesteal","\u751f\u547d\u7a83\u53d6","pct"],["stat_percent_damage","\u4f24\u5bb3","pct"],["stat_melee_damage","\u8fd1\u6218\u4f24\u5bb3","int"],["stat_ranged_damage","\u8fdc\u7a0b\u4f24\u5bb3","int"],["stat_elemental_damage","\u5143\u7d20\u4f24\u5bb3","int"],["stat_attack_speed","\u653b\u51fb\u901f\u5ea6","pct"],["stat_crit_chance","\u66b4\u51fb\u7387","pct"],["stat_engineering","\u5de5\u7a0b\u5b66","int"],["stat_range","\u8303\u56f4","int"],["stat_armor","\u62a4\u7532","int"],["stat_dodge","\u95ea\u907f","pct"],["stat_speed","\u901f\u5ea6","pct"],["stat_luck","\u5e78\u8fd0","int"],["stat_harvesting","\u6536\u83b7","int"]];
var $SECONDARY = [["consumable_heal","\u6d88\u8017\u6027\u6cbb\u7597","int"],["heal_when_pickup_gold","\u6750\u6599\u6cbb\u7597","pct"],["xp_gain","\u83b7\u5f97\u7ecf\u9a8c","pct"],["pickup_range","\u62fe\u53d6\u8303\u56f4","pct"],["items_price","\u9053\u5177\u4ef7\u683c","pct"],["explosion_damage","\u7206\u70b8\u4f24\u5bb3","pct"],["explosion_size","\u7206\u70b8\u8303\u56f4","pct"],["bounce","\u53cd\u5f39","int"],["piercing","\u8d2f\u901a","int"],["piercing_damage","\u8d2f\u901a\u4f24\u5bb3","pct"],["damage_against_bosses","\u5bf9\u5934\u76ee\u4f24\u5bb3","pct"],["structure_attack_speed","\u6784\u5efa\u7269\u7684\u653b\u51fb\u901f\u5ea6","pct"],["structure_range","\u6784\u7b51\u7269\u8303\u56f4","int"],["burning_cooldown_reduction","\u71c3\u70e7\u901f\u5ea6","pct"],["burning_spread","\u71c3\u70e7\u8513\u5ef6","int"],["knockback","\u51fb\u9000","int"],["chance_double_gold","\u51e0\u7387\u83b7\u5f97\u53cc\u500d\u6750\u6599","pct"],["free_rerolls","\u514d\u8d39\u5237\u65b0","int"],["trees","\u6811\u6728","int"],["number_of_enemies","\u654c\u4eba","pct"],["enemy_speed","\u654c\u4eba\u901f\u5ea6","pct"],["reroll_price","\u5237\u65b0\u4ef7\u683c","pct"]];
var $TEXT = (function(){var out=mapping([]);for (var _v1=iter(plus($PRIMARY,$SECONDARY)), _v2=0; _v2<_v1.length; _v2++) {
var _v3=_v1[_v2]; var $key = _v3[0]; var $name = _v3[1]; var $unit = _v3[2];
put(out,$key,[$name,$unit]);
} return out;}());
var $LOWER_IS_BETTER = ["items_price","enemy_speed","reroll_price","number_of_enemies"];
var $label=function($key){

var _v4=at($TEXT,$key); var $name = _v4[0]; var $unit = _v4[1];
if(truth((equal($key,"xp_gain")))){
return "\u83b7\u5f97\uff05\u7ecf\u9a8c";
}
return plus((truth((equal($unit,"pct")))?"\uff05":""),$name);
return null;
};
return {"LOWER_IS_BETTER":$LOWER_IS_BETTER,
"PRIMARY":$PRIMARY,
"SECONDARY":$SECONDARY,
"TEXT":$TEXT,
"label":$label};
}());
