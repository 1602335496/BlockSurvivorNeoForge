// Run via verify_game.py, which obtains expected states from the original engine.
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const assert = require("assert");
const read = name => fs.readFileSync(path.join("src/main/resources/blocksurvivor/game", name), "utf8");
const testHost = {read, now: () => 1000, log: () => {}};
const ctx = vm.createContext({host: testHost});
for (const name of ["runtime", "screen", ...JSON.parse(read("modules.json"))]) {
    vm.runInContext(read(name + ".js"), ctx, {filename: name + ".js"});
}
const cases = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const canonical = value => JSON.stringify(value, (_, x) => typeof x === "number" ? Math.round(x*10000)/10000 : x);
for (const test of cases) {
    const math = ctx.M.math;
    const native = {sin: math.sin, cos: math.cos, atan2: math.atan2};
    const trace = test.trig && !process.argv.includes("--native-math") ? test.trig : null;
    let trigIndex = 0;
    if (trace) {
        for (const name of Object.keys(native)) {
            math[name] = (...args) => {
                const [fn, values, result] = trace[trigIndex++];
                assert.equal(fn, name);
                args.forEach((v, i) => assert(Math.abs(v - values[i]) < 1e-10));
                assert(Math.abs(native[name](...args) - result) < 1e-12);
                return result;
            };
        }
    }
    const game = ctx.M.engine.Game(123);
    game.start_run(test.role, test.force ? null : test.weapon);
    if (test.encounter) {
        game.wave = test.encounter - 1;
        game.next_wave();
        game.iframe = game.time_left + 1;
    }
    if (test.force) {
        game.weapons = [];
        game._add_weapon(test.weapon, Math.min(...Object.keys(ctx.M.tables.WEAPONS[test.weapon][2])));
        const enemy = game.spawn_enemy("baby_alien");
        enemy.x = game.px + 48; enemy.y = game.py; enemy.hp = 500; enemy.max_hp = 500;
    }
    for (let i = 0; i < test.steps; i++) {
        game.move_x = i % 120 < 60 ? 1 : -1;
        game.step(1 / 30);
        if (i % 30 === 29) {
            const actual = [game.wave, game.level, game.gold, game.kills, game.hp, game.xp, game.px, game.py,
                game.enemies.map(e => [e.eid, e.x, e.y, e.hp]), game.golds.length];
            assert.strictEqual(canonical(actual), canonical(test.states[Math.floor(i / 30)]),
                test.role + " / " + test.weapon + " step " + (i + 1) + "\n" + canonical(actual) + "\n" + canonical(test.states[Math.floor(i / 30)]));
        }
    }
    if (trace) assert.equal(trigIndex, trace.length);
    Object.assign(math, native);
}
console.log(cases.length + " seeded Bedrock comparisons passed (" +
    (process.argv.includes("--native-math") ? "native math" : "shared trig results for long encounters") + ").");

if (process.argv[3]) {
    const expected = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
    const game = ctx.M.engine.Game(2026);
    game.start_run("character_well_rounded", "weapon_fist");
    let at = 0;
    function check() {
        const actual = [game.state, game.wave, game.cleared_wave, game.time_left, game.hp, game.gold,
            game.level, game.xp, game.choices, game.shop, game.weapons.map(w => [w.wid, w.lvl]), game.taken_items];
        assert.deepStrictEqual(JSON.parse(canonical(actual)), JSON.parse(canonical(expected[at++])),
            "Wave " + game.wave + " / " + game.state + " checkpoint " + at);
    }
    function upgrades() {
        while (game.state === "levelup") {
            game.choose_upgrade(0);
            check();
        }
    }
    for (let wave = 1; wave <= 20; wave++) {
        check();
        game.gain_xp(15);
        game.gold += 35;
        game.end_wave();
        check();
        upgrades();
        if (game.state === "over") {
            assert(wave === 20 && game.enter_endless());
            check();
            upgrades();
        }
        game.toggle_lock(0);
        game.reroll();
        check();
        game.buy_shop(1);
        check();
        game.leave_shop();
    }
    check();
    assert.strictEqual(at, expected.length);
    console.log(at + " wave, upgrade, shop and endless checkpoints matched Bedrock.");
}
