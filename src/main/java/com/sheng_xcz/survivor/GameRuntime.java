package com.sheng_xcz.survivor;

import com.google.gson.JsonParser;
import org.openjdk.nashorn.api.scripting.NashornScriptEngineFactory;

import javax.script.Invocable;
import javax.script.ScriptEngine;
import javax.script.ScriptException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CompletableFuture;

/** Loads only the program bundled in this mod. Resource packs may override its artwork. */
public final class GameRuntime {
    private static final CompletableFuture<GameRuntime> LOADING = CompletableFuture.supplyAsync(GameRuntime::new);
    private final ScriptEngine engine;

    private GameRuntime() {
        engine = new NashornScriptEngineFactory().getScriptEngine(
                new String[]{"--no-java", "--language=es5", "--optimistic-types=false"},
                GameRuntime.class.getClassLoader(), name -> false);
        engine.put("host", this);
        try {
            load("runtime");
            load("screen");
            for (var name : JsonParser.parseString(read("modules.json")).getAsJsonArray()) load(name.getAsString());
        } catch (ScriptException ex) {
            throw new IllegalStateException("Cannot load Block Survivor", ex);
        }
    }

    public static CompletableFuture<GameRuntime> loading() { return LOADING; }
    private void load(String name) throws ScriptException {
        engine.put(ScriptEngine.FILENAME, name + ".js");
        engine.eval(read(name + ".js"));
    }
    public String read(String name) {
        try (InputStream stream = GameRuntime.class.getResourceAsStream("/blocksurvivor/game/" + name)) {
            if (stream == null) throw new IOException(name);
            return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException ex) { throw new IllegalStateException(ex); }
    }
    public void log(String message) { com.mojang.logging.LogUtils.getLogger().debug("{}", message); }
    public Object invoke(String name, Object... args) {
        try { return ((Invocable) engine).invokeFunction(name, args); }
        catch (ReflectiveOperationException | ScriptException ex) { throw new IllegalStateException(name, ex); }
    }
    public void attach(SurvivorScreen screen) { engine.put("host", screen); }
    public void detach() { engine.put("host", this); }
}