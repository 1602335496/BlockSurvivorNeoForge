// Compare the live adapter's controls with the original Python ScreenNode requests.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = name => fs.readFileSync("src/main/resources/blocksurvivor/game/" + name, "utf8");
const host = {read, now: () => 1000, send() {}, log() {}, settings() {}, sound() {}};
const ctx = vm.createContext({host});
for (const name of ["runtime", "screen", ...JSON.parse(read("modules.json"))]) {
    vm.runInContext(read(name + ".js"), ctx, {filename: name + ".js"});
}
ctx.M.time.time = host.now;
let pages = 0;
for (const {viewport, states} of JSON.parse(fs.readFileSync(process.argv[2]))) {
    ctx.openGame("{}", "{}", ...viewport);
    const ui = ctx.ui;
    let at = 0;
    function check() {
        ui._sync_page();
        const [page, controls] = states[at++];
        const location = viewport.join("x") + " " + page;
        assert.equal(ui.page, page, location);
        assert.deepEqual(Object.keys(ui.vis).filter(k => ui.vis[k]).sort(), Object.keys(controls).sort(), location);
        for (const [name, [bounds, text, skin, font]] of Object.entries(controls)) {
            const control = ctx.controls[name];
            assert(control && control.visible, location + " " + name);
            const actual = JSON.parse(JSON.stringify([bounds && [control.pos, control.size],
                text === null ? null : control.text, skin === null ? null : control.skin, font && control.font]));
            assert.deepEqual(actual, [bounds, text, skin, font], location + " " + name);
        }
        pages++;
    }
    check();
    for (const action of [() => ui._open_catalog(), () => ui._close_catalog(), () => ui.machine.open(),
        () => ui.machine.back(), () => ui._enter_character_picker(), () => ui._pick_char(0),
        () => ui._confirm_char(), () => ui._pick_start_weapon(0), () => ui._start_with_weapon(),
        () => ui._toggle_pause(), () => ui._toggle_pause()]) {
        action();
        check();
    }
    ui.game.gain_xp(15);
    ui.game.end_wave();
    check();
    while (ui.game.state === "levelup") {
        ui._click_upgrade(0);
        check();
    }
    ui.game.finish(false);
    check();
    const resultLabels=ctx.active.filter(c=>c.page==="over_page" && c.type==="label");
    assert(resultLabels.some(c=>c.name==="over_title"));
    assert(resultLabels.every(c=>!c.shadow), "Result labels must have a single glyph pass");
    assert.equal(at, states.length);
    ctx.closeGame();
}
console.log(pages + " UI state comparisons passed.");

ctx.openGame("{}", "{}");
ctx.resizeGame(1152, 540);
const play = ctx.controls.home_play;
assert.equal(ctx.controls.home_prizes.topFace, "pressed");
assert.equal(ctx.controls.home_prizes.keepRatio, true);
assert.equal(ctx.controls.home_matte.keepRatio, false);
assert.deepEqual(Array.from(play.pos), [164, 273]);
assert.deepEqual(Array.from(ctx.controls.home_matte.size), [1152, 540]);
assert.equal(ctx.pointer("down", 440, 300), true);
assert.equal(ctx.pointer("up", 440, 300), true);
ctx.ui._sync_page();
assert.equal(ctx.ui.page, "character_page");
assert.equal(ctx.controls.char_confirm.topFace, "hover");
ctx.resizeGame(960, 720);
assert.deepEqual(Array.from(ctx.controls.char_header.pos), [28, 108]);
ctx.inputKey(87, true);
ctx.cancelInput();
assert.equal(ctx.system.is_key_down(87), false);
ctx.closeGame();
console.log("Window resizing, button hit testing and input cancellation passed.");

ctx.openGame("{}", "{}");
const tick = () => ctx.ui._tick(1/30,1000);
let keyboardTime=1000;
ctx.M.time.time=() => keyboardTime;
const key = (raw, mapped, state, mask=0, shift=false) => ctx.desktopKey(raw,mapped,state,shift,mask);
function tap(raw, mapped, mask=0, shift=false) {
    keyboardTime+=0.25;
    key(raw,mapped,true,mask,shift);
    key(raw,mapped,false,mask,shift);
    tick();
}
function activate(name) {
    const count=ctx.focusTargets().length;
    for(let i=0;i<=count;i++){
        if(ctx.focusButton && ctx.focusButton.name===name){
            tap(257,13);
            return;
        }
        tap(258,9);
    }
    assert.fail("Keyboard could not reach "+name+" on "+ctx.ui.page);
}
activate("home_catalog");
assert.equal(ctx.ui.page,"catalog_page");
activate("catalog_back");
activate("home_prizes");
assert.equal(ctx.ui.page,"lottery_page");
activate("draw_back");
tap(258,9);
assert.equal(ctx.focusButton.name,"home_play");
tap(258,9,0,true);
assert.notEqual(ctx.focusButton.name,"home_play");
tap(258,9);
tap(257,13);
assert.equal(ctx.ui.page,"character_page");
tap(262,39,8);
assert.equal(ctx.focusButton.name,"char_hit0");
tap(262,39,8);
assert.equal(ctx.focusButton.name,"char_hit1");
tap(257,13);
assert.equal(ctx.focusButton.name,"char_confirm");
tap(257,13);
assert.equal(ctx.ui.page,"select_page");
tap(257,13);
assert.equal(ctx.ui.start_picks.length,1); // The brawler equips two starting weapons.
tap(257,13);
assert.equal(ctx.ui.page,"world_page");
const before=[ctx.ui.game.px,ctx.ui.game.py];
const weapons=ctx.ui.game.weapons;
const originalCount=weapons.length;
while(weapons.length<=ctx.M.layout.HOTBAR_SLOTS)weapons.push(weapons[0]);
ctx.ui._render_hud();
assert.equal(ctx.controls.hotbar_next.visible,true);
tap(258,9);
assert.equal(ctx.ui.hotbar_page,1);
tap(258,9);
assert.equal(ctx.ui.hotbar_page,0);
weapons.length=originalCount;
ctx.ui._render_hud();
key(73,73,true,1); // Forward rebound to I.
key(262,39,true,8);
tick(); tick();
assert(ctx.ui.game.px>before[0] && ctx.ui.game.py<before[1]);
key(73,73,false,1); key(262,39,false,8);
tick();
assert.deepEqual([ctx.ui.move_x,ctx.ui.move_y],[0,0]);
key(65,65,true,4); ctx.cancelInput(); tick();
assert.equal(ctx.ui.move_x,0);
tap(256,27);
assert.equal(ctx.ui.page,"pause_page");
tap(256,27);
assert.equal(ctx.ui.page,"world_page");
ctx.ui.game.gain_xp(ctx.ui.game.next_xp*2);
ctx.ui.game.end_wave();
tick();
assert.equal(ctx.ui.game.state,"levelup");
while(ctx.ui.game.state==="levelup")activate("up_hit0");
assert.equal(ctx.ui.game.state,"shop");
activate("btn_go");
assert.equal(ctx.ui.game.state,"wave");
ctx.closeGame();
console.log("Keyboard-only menus, movement, hotbar paging, pause, upgrade and shop passed.");
