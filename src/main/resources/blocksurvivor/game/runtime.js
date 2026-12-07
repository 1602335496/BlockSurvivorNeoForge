// Python operations used by the original game. Collections keep Python indexing,
// truth and equality, including dictionaries keyed by an actor or coordinate pair.
var M = Object.create(null), serial = 0;
function readData(name) { return JSON.parse(String(host.read(name + ".json"))); }
function logMessage(s) { host.log(String(s)); }
function hidden(o,k,v) { Object.defineProperty(o,k,{value:v,writable:true,configurable:true}); return v; }
function instance(o) { return o && o.__actor === true; }
function key(k) {
    if (Array.isArray(k)) return "#tuple:" + JSON.stringify(k.map(key));
    if (typeof k === "object" && k !== null) return "#actor:" + (k.__id || hidden(k,"__id",++serial));
    return String(k);
}
function put(o,k,v) {
    if (Array.isArray(o)) { o[k < 0 ? o.length+k : k]=v; return; }
    var s=key(k);
    if (typeof k==="object" && k!==null) (o.__keys || hidden(o,"__keys",Object.create(null)))[s]=k;
    o[s]=v;
}
function at(o,k) {
    if (Array.isArray(o) || typeof o==="string") return o[k<0 ? o.length+k : k];
    var v=o[key(k)];
    return v===undefined && o.__counter ? 0 : v;
}
function keys(o) { return Object.keys(o).map(function(k){
    if (o.__keys && k in o.__keys) return o.__keys[k];
    return /^-?(0|[1-9][0-9]*)$/.test(k) ? +k : k;
}); }
function iter(o) {
    if (Array.isArray(o)) return o;
    if (typeof o==="string") return o.split("");
    return keys(o);
}
function mapping(pairs) {
    var o=Object.create(null);
    for(var i=0;i<pairs.length;i++) put(o,pairs[i][0],pairs[i][1]);
    return o;
}
function truth(v) {
    if (!v) return false;
    if (Array.isArray(v)) return v.length!==0;
    if (typeof v==="object" && !instance(v) && !(v instanceof Error)) return Object.keys(v).length!==0;
    return true;
}
function equal(a,b) {
    if (a===b) return true;
    if (Array.isArray(a) && Array.isArray(b)) return a.length===b.length && a.every(function(v,i){return equal(v,b[i]);});
    return (typeof a==="boolean" && typeof b==="number" || typeof b==="boolean" && typeof a==="number") && +a===+b;
}
function contains(o,v) {
    if (Array.isArray(o)) return o.indexOf(v)>=0 || Array.isArray(v) && o.some(function(a){return equal(a,v);});
    if (typeof o==="string") return o.indexOf(v)>=0;
    return Object.prototype.hasOwnProperty.call(o,key(v));
}
function erase(o,k) { if(Array.isArray(o))o.splice(k,1);else delete o[key(k)]; }
function slicePy(o,a,b,s) {
    if(s===-1)return typeof o==="string"?o.split("").reverse().join(""):o.slice().reverse();
    if(s>1)return o.slice(a===null?0:a,b===null?undefined:b).filter(function(_,i){return i%s===0;});
    return o.slice(a===null?0:a,b===null?undefined:b);
}
function assignSlice(o,v){ o.splice.apply(o,[0,o.length].concat(v)); }
function plus(a,b){return Array.isArray(a)?a.concat(b):a+b;}
function times(a,b){
    if(Array.isArray(b)||typeof b==="string")return times(b,a);
    if(Array.isArray(a)||typeof a==="string"){
        var r=typeof a==="string"?"":[]; for(var i=0;i<b;i++)r=r.concat(a);return r;
    }
    return a*b;
}
function floorDiv(a,b){return Math.floor(a/b);}
function modulo(a,b){
    if(typeof a!=="string"){
        var remainder=a%b;
        return remainder && ((remainder<0)!==(b<0)) ? remainder+b : remainder;
    }
    var args=Array.isArray(b)?b:[b],i=0;
    return a.replace(/%([-+0 ]*)(\d*)(?:\.(\d+))?([sdfix%])/g,function(_,flags,width,precision,type){
        if(type==="%")return "%";
        var v=args[i++],s= type==="s"?String(v):type==="f"?Number(v).toFixed(precision===undefined?6:+precision):type==="x"?Number(v).toString(16):String($int(v));
        if(flags.indexOf("+")>=0 && +v>=0)s="+"+s;
        while(s.length<+width)s=(flags.indexOf("0")>=0?"0":" ")+s;
        return s;
    });
}
function compare(a,b){
    if(Array.isArray(a)&&Array.isArray(b)){for(var i=0;i<Math.min(a.length,b.length);i++){var d=compare(a[i],b[i]);if(d)return d;}return a.length-b.length;}
    return a>b?1:a<b?-1:0;
}
function sortedValues(values,opts) {
    var pairs=iter(values).map(function(v,i){return [opts && opts.key?opts.key(v):v,i,v];});
    pairs.sort(function(a,b){return (opts && opts.reverse?-1:1)*compare(a[0],b[0]) || a[1]-b[1];});
    return pairs.map(function(p){return p[2];});
}
function extremes(args,sign){
    var values=Array.prototype.slice.call(args),opts=values[values.length-1];
    if(opts && typeof opts.key==="function")values.pop();else opts=null;
    if(values.length===1 && typeof values[0]!=="number")values=iter(values[0]);
    var best=values[0],score=opts && best!==undefined?opts.key(best):best;
    for(var i=1;i<values.length;i++){var v=values[i],s=opts?opts.key(v):v;if(compare(s,score)*sign>0){best=v;score=s;}}
    return best;
}
var $min=function(){return extremes(arguments,-1);},$max=function(){return extremes(arguments,1);};
var $bool=truth,$float=Number,$str=String,$abs=Math.abs,$round=function(x){return x<0?-Math.round(-x):Math.round(x);};
function $int(x){return x<0?Math.ceil(x):Math.floor(+x);}
function $len(x){return Array.isArray(x)||typeof x==="string"?x.length:Object.keys(x).length;}
function $range(start,end,step){if(end===undefined){end=start;start=0;}step=step||1;var r=[];for(var i=start;step>0?i<end:i>end;i+=step)r.push(i);return r;}
function $list(x){return x==null?[]:iter(x).slice();}
var $tuple=$list,$sorted=sortedValues,$bytes=String,$ord=function(s){return s.charCodeAt(0);};
function $set(x){var r=[];hidden(r,"__set",true);if(x!=null)iter(x).forEach(function(v){if(!contains(r,v))r.push(v);});return r;}
var $frozenset=$set;
function intersect(a,b){return Array.isArray(a)?$set(a.filter(function(x){return contains(b,x);})):a&b;}
function union(a,b){return Array.isArray(a)?$set(a.concat(b)):a|b;}
function $dict(x){var r=mapping([]);if(x!=null)method(r,"update",x);return r;}
$dict.fromkeys=function(x,v){return mapping(iter(x).map(function(k){return [k,v];}));};
function $zip(){var args=Array.prototype.map.call(arguments,iter);return $range(Math.min.apply(Math,args.map(function(v){return v.length;}))).map(function(i){return args.map(function(v){return v[i];});});}
function $enumerate(x,start){return iter(x).map(function(v,i){return [i+(start||0),v];});}
function $reversed(x){return $list(x).reverse();}
function $sum(x){return iter(x).reduce(function(a,b){return a+(+b);},0);}
function $any(x){return iter(x).some(truth);}
function $all(x){return iter(x).every(truth);}
function $next(x,fallback){return x.length?x.shift():fallback;}
function $isinstance(o,t){
    if(Array.isArray(t))return t.some(function(x){return $isinstance(o,x);});
    if(t===$list)return Array.isArray(o);
    if(t===$dict)return !!o && typeof o==="object" && !instance(o) && !Array.isArray(o);
    if(t===String)return typeof o==="string";
    return typeof t==="function" && o instanceof t;
}
function attr(o,k){
    var v=o[k];
    if(typeof v==="function" && !v.__class)return v.bind(o);
    if(v===undefined && (k==="get" || k==="append"))return function(){return method.apply(null,[o,k].concat(Array.prototype.slice.call(arguments)));};
    return v;
}
function $getattr(o,k,d){var v=attr(o,k);return v===undefined?d:v;}
function $hasattr(o,k){return o!=null && k in o;}
var $IOError=Error,$RuntimeError=Error,$ValueError=Error;
function $object(){}
$object.prototype.__actor=true;
function pyClass(base){
    function Class(){var o=Object.create(Class.prototype);if(o.__init__)o.__init__.apply(o,arguments);return o;}
    Class.__class=true;Class.prototype=Object.create(base.prototype);return Class;
}
function invoke(o,k,args){return o[k].apply(o,args);}
function method(o,k,a,b){
    if(o && (instance(o) || typeof o==="function" || Object.prototype.hasOwnProperty.call(o,k)) && typeof o[k]==="function")return o[k].apply(o,Array.prototype.slice.call(arguments,2));
    switch(k){
    case "get": var val=at(o,a);return val===undefined?(b===undefined?null:b):val;
    case "items":return keys(o).map(function(k){return [k,at(o,k)];});
    case "values":return keys(o).map(function(k){return at(o,k);});
    case "keys":return keys(o);
    case "setdefault":if(!contains(o,a))put(o,a,b);return at(o,a);
    case "clear":if(Array.isArray(o))o.length=0;else Object.keys(o).forEach(function(k){delete o[k];});return;
    case "update":
        if(o.__set){iter(a).forEach(function(v){method(o,"add",v);});return;}
        (Array.isArray(a)?a:method(a,"items")).forEach(function(p){put(o,p[0],p[1]);});return;
    case "append":o.push(a);if(o.__limit && o.length>o.__limit)o.shift();return;
    case "extend":Array.prototype.push.apply(o,iter(a));return;
    case "popleft":return o.shift();
    case "pop":if(Array.isArray(o))return o.splice(a===undefined?-1:a,1)[0];var old=at(o,a);erase(o,a);return old===undefined?b:old;
    case "add":if(!contains(o,a))o.push(a);return;
    case "intersection":return intersect(o,a);
    case "remove":case "discard":var idx=method(o,"index",a);if(idx>=0)o.splice(idx,1);return;
    case "index":for(var i=0;i<o.length;i++)if(equal(o[i],a))return i;return -1;
    case "count":return o.filter(function(x){return equal(x,a);}).length;
    case "sort":assignSlice(o,sortedValues(o,a));return;
    case "lower":return o.toLowerCase();
    case "isdigit":return /^\d+$/.test(o);
    case "join":return iter(a).join(o);
    case "replace":return o.split(a).join(b);
    case "startswith":case "endswith":return (Array.isArray(a)?a:[a]).some(function(s){return k==="startswith"?o.indexOf(s)===0:o.slice(-s.length)===s;});
    case "splitlines":return o.length?o.split(/\r?\n/):[];
    case "split":return a===undefined?o.trim().split(/\s+/):o.split(a);
    case "rsplit":var p=o.lastIndexOf(a);return p<0?[o]:[o.slice(0,p),o.slice(p+a.length)];
    case "rpartition":var j=o.lastIndexOf(a);return j<0?["","",o]:[o.slice(0,j),a,o.slice(j+a.length)];
    case "rstrip":var end=o.length;while(end && (a===undefined?/\s/.test(o[end-1]):a.indexOf(o[end-1])>=0))end--;return o.slice(0,end);
    case "encode":case "decode":return o;
    default:throw Error("Unknown collection method "+k);
    }
}
M.collections={
    deque:function(opts){var r=[];if(opts && opts.maxlen)hidden(r,"__limit",opts.maxlen);return r;},
    Counter:function(values){var r=mapping([]);hidden(r,"__counter",true);if(values)iter(values).forEach(function(k){put(r,k,at(r,k)+1);});return r;}
};
M.math={pi:Math.PI,ceil:Math.ceil,floor:Math.floor,cos:Math.cos,sin:Math.sin,atan2:Math.atan2,sqrt:Math.sqrt,exp:Math.exp,hypot:function(x,y){return Math.sqrt(x*x+y*y);}};
M.itertools={chain:function(){return [].concat.apply([],Array.prototype.map.call(arguments,iter));}};
M.copy={deepcopy:function(x){return JSON.parse(JSON.stringify(x));}};
M.re={compile:function(p){var regex=new RegExp(p,"g");return {findall:function(s){return s.match(regex)||[];}};}};
M.time={time:function(){return Date.now()/1000;},perf_counter:function(){return host.now();}};
M.traceback={format_exc:function(){return "Game callback";}};
// Python 2.7 Random seeds MT19937 with little-endian 32-bit words and combines
// two tempered draws for its 53-bit random(). The game supplies an integer seed.
M.random={Random:function(seed){
    var state=new Array(624), pos=624, gaussian=null;
    function multiply(a,b){return (((a&65535)*b)+(((a>>>16)*b&65535)<<16))>>>0;}
    state[0]=19650218;
    for(var i=1;i<624;i++)state[i]=(multiply(state[i-1]^(state[i-1]>>>30),1812433253)+i)>>>0;
    var n=Math.floor(Math.abs(seed==null?Math.random()*4294967296:seed)),words=[];
    do{words.push(n>>>0);n=Math.floor(n/4294967296);}while(n);
    var j=0;i=1;
    for(var k=Math.max(624,words.length);k>0;k--){
        state[i]=((state[i]^multiply(state[i-1]^(state[i-1]>>>30),1664525))+words[j]+j)>>>0;
        if(++i>=624){state[0]=state[623];i=1;}j=(j+1)%words.length;
    }
    for(k=623;k>0;k--){
        state[i]=((state[i]^multiply(state[i-1]^(state[i-1]>>>30),1566083941))-i)>>>0;
        if(++i>=624){state[0]=state[623];i=1;}
    }
    state[0]=0x80000000;
    function word(){
        var y;
        if(pos>=624){
            for(var t=0;t<624;t++){
                y=(state[t]&0x80000000)|(state[(t+1)%624]&0x7fffffff);
                state[t]=state[(t+397)%624]^(y>>>1)^((y&1)?0x9908b0df:0);
            }
            pos=0;
        }
        y=state[pos++];y^=y>>>11;y^=(y<<7)&0x9d2c5680;y^=(y<<15)&0xefc60000;y^=y>>>18;return y>>>0;
    }
    function random(){return ((word()>>>5)*67108864+(word()>>>6))/9007199254740992;}
    function randrange(n){return Math.floor(random()*n);}
    return {random:random,randrange:randrange,randint:function(a,b){return a+randrange(b-a+1);},
        uniform:function(a,b){return a+random()*(b-a);},choice:function(x){return x[randrange(x.length)];},
        shuffle:function(x){for(var i=x.length-1;i>0;i--){var j=randrange(i+1),v=x[i];x[i]=x[j];x[j]=v;}},
        gauss:function(m,s){var z=gaussian;gaussian=null;if(z===null){var a=random()*2*Math.PI,r=Math.sqrt(-2*Math.log(1-random()));z=Math.cos(a)*r;gaussian=Math.sin(a)*r;}return m+s*z;}};
}};
