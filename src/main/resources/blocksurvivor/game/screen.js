// Native input and drawing adapter for the original 960 x 540 ScreenNode.
var layoutFile=readData("interface"), active=[], controls={}, root={}, pressed={}, down={}, capture=null;
var settings={}, records={}, ui=null, mouse=[0,0], requestedClose=false;
var viewport=[960,540];
var focusButton=null, keyboardHold=null, heldKeys={}, hardwareMove=0, eventMove=0;
var movementCodes=[87,83,65,68];
function noop(){}
function Control(name,def){
    this.name=name; this.type=def.type; this.layer=def.layer||0;
    this.pos=def.offset||[0,0]; this.layoutSize=def.size||["100%","100%"];
    this.size=this.layoutSize.map(function(n,i){return n==="100%"?viewport[i]:n;});
    this.color=def.color||[1,1,1]; this.alpha=def.alpha===undefined?1:def.alpha;
    this.visible=def.visible!==false; this.text=def.text||""; this.font=def.font_scale_factor||1;
    this.align=def.text_alignment||"left"; this.shadow=!!def.shadow;
    this.skin=def.texture||""; this.border=(def.nineslice_size||[0])[0]||0;
    this.keepRatio=def.keep_ratio!==false && !def.fill;
    this.faces=[];
    var that=this;
    (def.controls||[]).forEach(function(child){
        var state=Object.keys(child)[0], v=child[state];
        if(state==="default"){that.skin=v.texture==="$stick_skin"?(def.$stick_skin||"textures/survivor/char_button"):v.texture;that.border=(v.nineslice_size||[0])[0]||0;that.alpha*=v.alpha===undefined?1:v.alpha;that.keepRatio=v.keep_ratio!==false && !v.fill;}
        else if(state==="hover"||state==="pressed")that[state]=v.texture;
        if(state==="default"||state==="hover"||state==="pressed")that.faces.push(state);
    });
}
Control.prototype={
    asImage:function(){return this.type==="image"?this:null;},asButton:function(){return this.type==="button"?this:null;},
    asLabel:function(){return this.type==="label"?this:null;},SetVisible:function(v){this.visible=v;},
    SetPosition:function(v){this.pos=v;},SetSize:function(v){this.size=v;this.layoutSize=v;},SetText:function(v){this.text=v;},
    SetTextFontSize:function(v){this.font=v;},SetSprite:function(v){this.skin=v;},SetAlpha:function(v){this.alpha=v;},
    SetSpriteColor:function(v){this.color=v;},AddTouchEventParams:noop,
    SetButtonTouchDownCallback:function(fn){this.onDown=fn;},SetButtonTouchMoveCallback:function(fn){this.onMove=fn;},
    SetButtonTouchCancelCallback:function(fn){this.cancel=fn;},SetButtonScreenExitCallback:function(fn){this.onExit=fn;},
    SetButtonTouchUpCallback:function(fn){this.onUp=fn;}
};
function mount(page,defs){
    var skinOrder={};
    defs.forEach(function(row){
        var id=Object.keys(row)[0],parts=id.split("@"),name=parts[0],data=row[id];
        if(parts.length>1){
            var base=layoutFile[parts[1].split(".").pop()], merged={};
            Object.keys(base).forEach(function(k){merged[k]=base[k];});
            Object.keys(data).forEach(function(k){merged[k]=data[k];}); data=merged;
        }
        var ctrl=new Control(name,data);
        // Java's offset text shadow doubles the narrow strokes on the flat results panel.
        if(page==="over_page" && ctrl.type==="label")ctrl.shadow=false;
        // The component declares images named default/hover/pressed without binding
        // them as button states. Bedrock displays them all, batching by texture.
        if(ctrl.faces.length && !data.default_control && !data.hover_control && !data.pressed_control){
            var rank=skinOrder[ctrl.layer]||(skinOrder[ctrl.layer]=[]);
            var last=-1;
            ctrl.faces.forEach(function(face){
                var skin=face==="default"?ctrl.skin:ctrl[face];
                if(rank.indexOf(skin)<0)rank.push(skin);
                if(rank.indexOf(skin)>last){last=rank.indexOf(skin);ctrl.topFace=face;}
            });
        }
        ctrl.page=page;ctrl.order=active.length;
        controls[name]=ctrl;active.push(ctrl);
    });
    active.sort(function(a,b){return a.layer-b.layer || a.order-b.order;});
}
function screenBase(){}
screenBase.prototype=Object.create($object.prototype);
screenBase.__init__=noop;
screenBase.prototype.GetBaseUIControl=function(path){
    if(path==="/root")return root;
    var parts=path.split("/"),name=parts.pop();
    if(name==="default"){
        var parent=controls[parts.pop()];
        return {asImage:function(){return this;},asLabel:function(){return null;},asButton:function(){return null;},
            SetSprite:function(v){parent.skin=v;},SetVisible:noop,SetSpriteColor:function(v){parent.color=v;}};
    }
    return controls[name]||null;
};
screenBase.prototype.CreateChildControl=function(_,page){mount(page,layoutFile[page].controls);return {page:page};};
screenBase.prototype.RemoveChildControl=function(group){
    active=active.filter(function(c){if(c.page!==group.page)return true;delete controls[c.name];if(capture===c)capture=null;return false;});return true;
};
screenBase.prototype.UpdateScreen=noop;
var config={
    GetConfigData:function(k,shared){var v=(shared?settings:records)[k];return v===undefined?null:v;},
    SetConfigData:function(k,v,shared){
        if(shared){settings[k]=v;host.settings(JSON.stringify(settings));}
        else {records[k]=v;host.send("save",JSON.stringify({key:k,value:v}));}
        return true;
    }
};
var system={game_config:config,on_game_closed:noop,
    take_presses:function(){var result=keys(pressed);pressed={};return result;},
    is_key_down:function(k){
        var i=movementCodes.indexOf(k);
        return !!down[k] || (i>=0 && !!((hardwareMove|eventMove)&(1<<i)));
    },
    NotifyToServer:function(event,data){host.send(event,JSON.stringify(data));}
};
var apiFactory={
    CreateConfigClient:function(){return config;},CreateGame:function(){return {
        GetScreenSize:function(){return viewport.slice();},AddRepeatedTimer:function(){return 1;},CancelTimer:noop};},
    CreateActorMotion:function(){return {GetMousePosition:function(){return mouse;}};},
    CreateCustomAudio:function(){return {PlayCustomMusic:function(sound,pos,vol,pitch){host.sound(sound,vol,pitch);return true;}};}
};
M.extraClientApi={GetSystem:function(){return system;},GetScreenNodeCls:function(){return screenBase;},
    GetPlatform:function(){return 0;},GetLevelId:function(){return 0;},GetLocalPlayerId:function(){return 0;},
    GetEngineCompFactory:function(){return apiFactory;},PopScreen:function(){requestedClose=true;},
    HideSlotBarGui:noop,HideCrossHairGUI:noop};
function openGame(profile,prefs,w,h){
    cancelInput();
    viewport=[w||960,h||540];
    records=JSON.parse(String(profile));settings=JSON.parse(String(prefs));system.all_characters=!!records.all;
    active=[];controls={};down={};pressed={};capture=null;requestedClose=false;
    mount("root",layoutFile.survivor_main.controls[0].root.controls);
    ui=M.survivor_main.survivor_main("survivor","survivor_main",{});ui.Create();
}
function resizeGame(w,h){
    if(viewport[0]===w && viewport[1]===h)return;
    viewport=[w,h];
    active.forEach(function(c){
        c.size=c.layoutSize.map(function(n,i){return n==="100%"?viewport[i]:n;});
    });
    if(ui)ui._layout(false);
}
function serverEvent(kind,json){
    var data=JSON.parse(String(json));
    if(kind==="balance")ui.machine.balance(data);
    if(kind==="delivery")ui.machine.delivered(data);
    if(kind==="access"){system.all_characters=data.all;ui._on_state_change();}
}
function inputKey(k,held){if(held){if(!down[k])pressed[k]=true;down[k]=true;}else delete down[k];}
function cancelInput(){
    down={};pressed={};heldKeys={};hardwareMove=eventMove=0;
    if(keyboardHold)releaseFocus(true);
    focusButton=null;
    var current=capture;
    capture=null;
    if(current && current.cancel)current.cancel({TouchPosX:mouse[0],TouchPosY:mouse[1]});
}
function inBattle(){return ui && ui.game.state==="wave" && !ui.paused;}
function focusTargets(){
    var result=[];
    active.forEach(function(c){
        if(c.type!=="button" || !c.visible || !(c.onUp || c.onDown) || c.name==="stick_hit")return;
        if(c.pos[0]+c.size[0]<=0 || c.pos[1]+c.size[1]<=0 || c.pos[0]>=viewport[0] || c.pos[1]>=viewport[1])return;
        var inventory=/^pause_(weapon|item)_hold$/.exec(c.name);
        if(inventory){
            for(var i=0,slot; (slot=controls["pause_"+inventory[1]+"_slot"+i]); i++){
                if(slot.visible){slot.keyboardButton=c;result.push(slot);}
            }
        }else result.push(c);
    });
    return result.sort(function(a,b){return a.pos[1]-b.pos[1] || a.pos[0]-b.pos[0] || a.order-b.order;});
}
function center(c,i){return c.pos[i]+c.size[i]/2;}
function focusMove(code,reverse){
    var targets=focusTargets(), index=targets.indexOf(focusButton);
    if(!targets.length)return;
    if(code===9){
        focusButton=targets[(index<0?(reverse?targets.length-1:0):(index+(reverse?-1:1)+targets.length)%targets.length)];
        return;
    }
    if(index<0){
        var preferred=controls.home_play || controls.char_hit0 || controls.start_choice_hit1 || controls.up_hit0 || controls.shop_hit0;
        focusButton=targets.indexOf(preferred)>=0?preferred:targets[0];
        return;
    }
    var axis=(code===37||code===39)?0:1, sign=(code===37||code===38)?-1:1;
    var best=null, distance=Infinity;
    targets.forEach(function(c){
        var along=(center(c,axis)-center(focusButton,axis))*sign;
        if(along<=0.01)return;
        var across=Math.abs(center(c,1-axis)-center(focusButton,1-axis));
        var score=along+across*3+across*across/along;
        if(score<distance){best=c;distance=score;}
    });
    if(best)focusButton=best;
}
function releaseFocus(cancel){
    var hold=keyboardHold;
    keyboardHold=null;
    var c=hold.button;
    if(!c.visible || controls[c.name]!==c)return;
    if(cancel){if(c.cancel)c.cancel(hold.point);return;}
    if(c.onUp)c.onUp(hold.point);
    if(/^char_hit\d+$/.test(c.name) && controls.char_confirm.visible)focusButton=controls.char_confirm;
    if(/^start_choice_hit\d+$/.test(c.name))focusButton=controls.start_confirm;
}
function desktopKey(raw,code,held,shift,move){
    if(!held){
        delete heldKeys[raw];
        eventMove=Object.keys(heldKeys).reduce(function(mask,id){return mask|heldKeys[id];},0);
        if(keyboardHold && keyboardHold.raw===raw)releaseFocus(false);
        inputKey(code,false);
        return;
    }
    if(Object.prototype.hasOwnProperty.call(heldKeys,raw))return;
    heldKeys[raw]=0;
    if(inBattle() && move){
        heldKeys[raw]=move;eventMove|=move;
        movementCodes.forEach(function(k,i){if(move&(1<<i))pressed[k]=true;});
        return;
    }
    if(inBattle() && code===9){
        if(controls.hotbar_next.visible)ui._next_hotbar_page();
        return;
    }
    if(!inBattle()){
        var nav=code>=37 && code<=40?code:({87:38,83:40,65:37,68:39})[code];
        if(!nav && move)nav=move&1?38:move&2?40:move&4?37:39;
        if(code===9 || nav){
            if(keyboardHold)releaseFocus(true);
            if(shift && nav && ui.stick_draft){
                var d=ui.stick_draft;
                ui.stick_draft=M.stick_layout.placement(d[0]+(nav===39?4:nav===37?-4:0),d[1]+(nav===40?4:nav===38?-4:0),d[2]);
                ui._render_stick_editor();
            }else focusMove(nav||code,shift);
            return;
        }
        if(code===13 && focusButton && focusTargets().indexOf(focusButton)>=0){
            var c=focusButton.keyboardButton || focusButton;
            var point={TouchPosX:center(focusButton,0),TouchPosY:center(focusButton,1)};
            keyboardHold={raw:raw,button:c,point:point};
            if(c.onDown)c.onDown(point);
            return;
        }
    }
    inputKey(code,true);
}
function under(c,x,y){return x>=c.pos[0]&&x<c.pos[0]+c.size[0]&&y>=c.pos[1]&&y<c.pos[1]+c.size[1];}
function pointer(action,x,y){
    mouse=[x,y];var args={TouchPosX:x,TouchPosY:y};
    if(action==="down"){
        if(keyboardHold)releaseFocus(true);
        focusButton=null;
        for(var i=active.length-1;i>=0;i--){var c=active[i];if(c.type==="button"&&c.visible&&under(c,x,y)){
            capture=c;if(c.onDown)c.onDown(args);return true;
        }}
    }else if(capture){
        var current=capture;
        if(action==="move" && current.onExit && (x<0 || y<0 || x>=viewport[0] || y>=viewport[1])){
            capture=null;current.onExit(args);
        }else if(action==="move"){if(current.onMove)current.onMove(args);}
        else {capture=null;if((under(current,x,y)||current.onDown)&&current.onUp)current.onUp(args);else if(current.cancel)current.cancel(args);}
        return true;
    }
    return false;
}
var nextStep=0;
function frame(x,y,move){
    hardwareMove=inBattle()?(move||0):0;
    mouse=[x,y];
    var now=host.now();
    if(!nextStep || now>=nextStep){
        ui.on_tick();
        nextStep=now+1/30-Math.min(1/30,Math.max(0,now-(nextStep||now)));
    }
    if(requestedClose)return false;
    if(!ui.running)throw Error("The game timer stopped. See the preceding game log.");
    ui.render_frame();
    for(var i=0;i<active.length;i++){
        var c=active[i];if(!c.visible || c.alpha<=0)continue;
        var pos=c.pos,size=c.size,col=c.color;
        if(pos[0]+size[0]<0||pos[1]+size[1]<0||pos[0]>viewport[0]||pos[1]>viewport[1])continue;
        if(c.type==="label"){
            if(c.text)host.label(String(c.text),pos[0],pos[1],size[0],size[1],c.font,c.align,c.shadow,col[0],col[1],col[2],c.page==="over_page");
        }else{
            var tex=c.skin;
            if(c.topFace)tex=c.topFace==="default"?c.skin:c[c.topFace];
            else if(c.type==="button" && under(c,x,y))tex=(c===capture?c.pressed:c.hover)||tex;
            if(tex)host.sprite(String(tex),pos[0],pos[1],size[0],size[1],c.border,c.keepRatio,col[0],col[1],col[2],c.alpha);
        }
    }
    if(focusButton && (!focusButton.visible || controls[focusButton.name]!==focusButton || inBattle()))focusButton=null;
    if(focusButton)host.focusOutline(focusButton.pos[0],focusButton.pos[1],focusButton.size[0],focusButton.size[1]);
    if(ui.page==="home_page")host.keyboardHint(ui.ox+68*ui.k,ui.oy+486*ui.k,ui.k);
    return true;
}
function closeGame(){cancelInput();if(ui){ui.Destroy();ui=null;}active=[];controls={};capture=null;nextStep=0;}
