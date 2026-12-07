package com.sheng_xcz.survivor;

import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.mojang.logging.LogUtils;
import com.mojang.blaze3d.pipeline.TextureTarget;
import com.mojang.blaze3d.platform.GlStateManager;
import com.mojang.blaze3d.platform.InputConstants;
import com.mojang.blaze3d.systems.RenderSystem;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.KeyMapping;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.util.FormattedCharSequence;
import net.neoforged.fml.loading.FMLPaths;
import org.lwjgl.glfw.GLFW;
import org.lwjgl.opengl.GL11;
import org.lwjgl.opengl.GL30;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.*;

public final class SurvivorScreen extends Screen {
    private static final ResourceLocation UI_FONT = ResourceLocation.fromNamespaceAndPath(BlockSurvivor.MODID, "interface");
    private static final Path SETTINGS = FMLPaths.CONFIGDIR.get().resolve("blocksurvivor-ui.json");
    private static final Map<String,String> BLOCKS = Map.of("chest_front","oak_planks","sapling_oak","oak_sapling","target_top","target_top");
    private static final Map<String,String> SOUNDS = Map.ofEntries(
            Map.entry("random.levelup","entity.player.levelup"), Map.entry("game.player.die","entity.player.death"),
            Map.entry("game.player.hurt","entity.player.hurt"), Map.entry("note.bell","block.note_block.bell"),
            Map.entry("note.chime","block.note_block.chime"), Map.entry("random.anvil_use","block.anvil.use"),
            Map.entry("note.pling","block.note_block.pling"), Map.entry("random.orb","entity.experience_orb.pickup"),
            Map.entry("note.bass","block.note_block.bass"), Map.entry("random.click","ui.button.click"),
            Map.entry("random.eat","entity.generic.eat"), Map.entry("random.explode","entity.generic.explode"),
            Map.entry("dig.wood","block.wood.break"), Map.entry("game.player.attack.critical","entity.player.attack.crit"),
            Map.entry("random.pop","entity.item.pickup"), Map.entry("game.player.attack.nodamage","entity.player.attack.nodamage"),
            Map.entry("mob.irongolem.throw","entity.iron_golem.attack"), Map.entry("tile.piston.out","block.piston.extend"),
            Map.entry("firework.blast","entity.firework_rocket.blast"), Map.entry("firework.large_blast","entity.firework_rocket.large_blast"),
            Map.entry("firework.launch","entity.firework_rocket.launch"), Map.entry("crossbow.shoot","item.crossbow.shoot"),
            Map.entry("random.bow","entity.arrow.shoot"), Map.entry("mob.snowgolem.shoot","entity.snow_golem.shoot"),
            Map.entry("mob.blaze.shoot","entity.blaze.shoot"), Map.entry("random.glass","block.glass.break"),
            Map.entry("mob.shulker.shoot","entity.shulker.shoot"), Map.entry("game.player.attack.strong","entity.player.attack.strong"));
    private final String profile;
    private final List<Payloads.GameEvent> pending = new ArrayList<>();
    private final Map<String,Sprite> sprites = new HashMap<>();
    private final Map<LabelKey,List<FormattedCharSequence>> lines = new LinkedHashMap<>(128,.75f,true) {
        @Override protected boolean removeEldestEntry(Map.Entry<LabelKey,List<FormattedCharSequence>> eldest) { return size() > 512; }
    };
    private GameRuntime game;
    private JsonObject dimensions;
    private GuiGraphics graphics;
    private TextureTarget uiTarget;
    private boolean failed;
    private boolean previousHideGui;
    private boolean windowActive;
    private String failure;
    private double scaleX, scaleY;
    private int viewportWidth, viewportHeight;
    private final int[] arrows={GLFW.GLFW_KEY_UP,GLFW.GLFW_KEY_DOWN,GLFW.GLFW_KEY_LEFT,GLFW.GLFW_KEY_RIGHT};
    private KeyMapping[] movement;
    private Component moveHint;
    private static final Component MENU_HINT=Component.translatable("screen.blocksurvivor.keyboard_menu");

    public SurvivorScreen(String profile) {
        super(Component.literal("方块幸存者"));
        this.profile = profile;
        GameRuntime.loading();
    }
    @Override public void added() {
        var client = Minecraft.getInstance();
        previousHideGui = client.options.hideGui;
        client.options.hideGui = true;
        windowActive = client.isWindowActive();
    }
    @Override protected void init() {
        var options=minecraft.options;
        movement=new KeyMapping[]{options.keyUp,options.keyDown,options.keyLeft,options.keyRight};
        moveHint=Component.translatable("screen.blocksurvivor.keyboard_move",movement[0].getTranslatedKeyMessage(),
                movement[2].getTranslatedKeyMessage(),movement[1].getTranslatedKeyMessage(),movement[3].getTranslatedKeyMessage());
        var window = minecraft.getWindow();
        int pixelsWide = Math.max(1, window.getWidth());
        int pixelsHigh = Math.max(1, window.getHeight());
        // Bedrock's desktop UI enlarges a 376 x 250 canvas by an integer factor.
        // ScreenNode receives the resulting logical dimensions before it sizes its controls.
        int uiScale = Math.max(1, Math.min(pixelsWide / 376, pixelsHigh / 250));
        viewportWidth = Math.ceilDiv(pixelsWide, uiScale);
        viewportHeight = Math.ceilDiv(pixelsHigh, uiScale);
        scaleX = (double)width / viewportWidth;
        scaleY = (double)height / viewportHeight;
        if (game != null && !failed) game.invoke("resizeGame", viewportWidth, viewportHeight);
        lines.clear();
    }
    @Override public boolean isPauseScreen() { return false; }
    @Override public void render(GuiGraphics g, int mouseX, int mouseY, float partialTick) {
        if (!failed && game == null && GameRuntime.loading().isDone()) {
            try {
                game = GameRuntime.loading().join();
                game.attach(this);
                dimensions = JsonParser.parseString(game.read("textures.json")).getAsJsonObject();
                game.invoke("openGame", profile, loadSettings(), viewportWidth, viewportHeight);
                for (var event : pending) game.invoke("serverEvent", event.kind(), event.data());
                pending.clear();
            } catch (RuntimeException ex) { fail(ex); }
        }
        if (failed || game == null) {
            g.fill(0, 0, width, height, 0xFF131A19);
            g.drawCenteredString(font, failed ? failure : "正在载入方块幸存者…", width / 2, height / 2, 0xFFFFFFFF);
            return;
        }
        g.flush();
        var main = minecraft.getMainRenderTarget();
        if (uiTarget == null || uiTarget.width != main.width || uiTarget.height != main.height) {
            if (uiTarget != null) uiTarget.destroyBuffers();
            uiTarget = new TextureTarget(main.width, main.height, false, Minecraft.ON_OSX);
        }
        uiTarget.bindWrite(true);
        graphics = g;
        g.pose().pushPose();
        g.pose().scale((float)scaleX, (float)scaleY, 1);
        boolean close = false;
        RenderSystem.enableBlend();
        RenderSystem.defaultBlendFunc();
        try {
            g.fill(0, 0, viewportWidth, viewportHeight, 0xFF131A19);
            boolean focused = minecraft.isWindowActive();
            if (windowActive && !focused) game.invoke("cancelInput");
            windowActive = focused;
            close = Boolean.FALSE.equals(game.invoke("frame", mouseX/scaleX, mouseY/scaleY, focused ? heldMovement() : 0));
        }
        catch (RuntimeException ex) { fail(ex); }
        finally {
            RenderSystem.disableBlend();
            g.pose().popPose();
            g.flush();
            try {
                // Keep Minecraft's HUD depth buffer out of the UI, then copy each finished pixel once.
                GlStateManager._glBindFramebuffer(GL30.GL_DRAW_FRAMEBUFFER, main.frameBufferId);
                GlStateManager._glBindFramebuffer(GL30.GL_READ_FRAMEBUFFER, uiTarget.frameBufferId);
                GlStateManager._glBlitFrameBuffer(0, 0, uiTarget.width, uiTarget.height,
                        0, 0, main.width, main.height, GL30.GL_COLOR_BUFFER_BIT, GL30.GL_NEAREST);
            } finally {
                main.bindWrite(true);
                graphics = null;
            }
        }
        if (close) onClose();
    }

    private void fail(RuntimeException ex) {
        failed = true;
        failure = "方块幸存者运行出错，请按 Esc 返回。详情见 latest.log";
        LogUtils.getLogger().error("Block Survivor screen", ex);
    }
    public void receive(Payloads.GameEvent event) {
        if (failed) return;
        if (game == null) pending.add(event);
        else {
            try { game.invoke("serverEvent", event.kind(), event.data()); }
            catch (RuntimeException ex) { fail(ex); }
        }
    }
    private static int gameKey(int key) {
        return switch(key) {
            case GLFW.GLFW_KEY_ESCAPE -> 27;
            case GLFW.GLFW_KEY_ENTER, GLFW.GLFW_KEY_KP_ENTER -> 13;
            case GLFW.GLFW_KEY_LEFT -> 37;
            case GLFW.GLFW_KEY_UP -> 38;
            case GLFW.GLFW_KEY_RIGHT -> 39;
            case GLFW.GLFW_KEY_DOWN -> 40;
            case GLFW.GLFW_KEY_TAB -> 9;
            default -> key;
        };
    }
    private int heldMovement() {
        long window=minecraft.getWindow().getWindow();
        int mask=0;
        for(int i=0;i<movement.length;i++){
            var key=movement[i].getKey();
            if(InputConstants.isKeyDown(window,arrows[i]) || (key.getType()==InputConstants.Type.KEYSYM
                    && key.getValue()>=GLFW.GLFW_KEY_SPACE && InputConstants.isKeyDown(window,key.getValue())))mask|=1<<i;
        }
        return mask;
    }
    private void desktopKey(int key,int scan,int mods,boolean held) {
        int move=0;
        for(int i=0;i<movement.length;i++){
            if(key==arrows[i] || movement[i].matches(key,scan))move|=1<<i;
        }
        game.invoke("desktopKey",key==GLFW.GLFW_KEY_UNKNOWN?-1-scan:key,gameKey(key),held,(mods&GLFW.GLFW_MOD_SHIFT)!=0,move);
    }
    @Override public boolean keyPressed(int key, int scan, int mods) {
        if (failed || game == null) return super.keyPressed(key, scan, mods);
        desktopKey(key,scan,mods,true);
        return true;
    }
    @Override public boolean keyReleased(int key, int scan, int mods) {
        if (game != null && !failed) desktopKey(key,scan,mods,false);
        return true;
    }
    private boolean pointer(String event,double x,double y,int button) {
        return button == 0 && game != null && !failed && Boolean.TRUE.equals(game.invoke("pointer", event, x/scaleX, y/scaleY));
    }
    @Override public boolean mouseClicked(double x,double y,int button) { return pointer("down",x,y,button); }
    @Override public boolean mouseDragged(double x,double y,int button,double dx,double dy) { return pointer("move",x,y,button); }
    @Override public boolean mouseReleased(double x,double y,int button) { return pointer("up",x,y,button); }
    private boolean serverClosed;

    void closeFromServer() {
        serverClosed = true;
        minecraft.setScreen(null);
    }

    @Override public void removed() {
        Minecraft.getInstance().options.hideGui = previousHideGui;
        try { if (game != null) game.invoke("closeGame"); }
        catch (RuntimeException ex) { LogUtils.getLogger().error("Closing Block Survivor",ex); }
        finally {
            if (uiTarget != null) {
                uiTarget.destroyBuffers();
                uiTarget = null;
            }
            if (game != null) game.detach();
            if (!serverClosed && minecraft != null && minecraft.getConnection() != null) ClientNetwork.send("close","{}");
            super.removed();
        }
    }
    public double now() { return System.nanoTime() * 1e-9; }
    public void focusOutline(double x,double y,double w,double h) {
        graphics.renderOutline((int)Math.floor(x),(int)Math.floor(y),(int)Math.ceil(w),(int)Math.ceil(h),0xFFFFDF83);
    }
    public void keyboardHint(double x,double y,double scale) {
        var pose=graphics.pose();
        pose.pushPose();
        pose.translate(x,y,0);
        pose.scale((float)scale,(float)scale,1);
        graphics.drawString(font,moveHint,0,0,0xFFFFFFFF,true);
        graphics.drawString(font,MENU_HINT,0,12,0xFFFFFFFF,true);
        pose.popPose();
    }
    public void send(String kind,String data) { ClientNetwork.send(kind,data); }
    public void log(String text) {
        if (text.contains("ERR") || text.contains(" err ") || text.contains("fail")) LogUtils.getLogger().warn("{}",text);
        else LogUtils.getLogger().debug("{}",text);
    }
    private String loadSettings() {
        try {
            if (Files.exists(SETTINGS)) return JsonParser.parseString(Files.readString(SETTINGS)).getAsJsonObject().toString();
        } catch (IOException | RuntimeException ex) { LogUtils.getLogger().warn("Reading Block Survivor settings",ex); }
        return "{}";
    }
    public void settings(String json) throws IOException {
        Path tmp = Files.createTempFile(SETTINGS.getParent(),"blocksurvivor-", ".tmp");
        try {
            Files.writeString(tmp,json);
            Files.move(tmp,SETTINGS,StandardCopyOption.REPLACE_EXISTING);
        } finally { Files.deleteIfExists(tmp); }
    }
    public void sound(String bedrock,double volume,double pitch) {
        ResourceLocation id=ResourceLocation.withDefaultNamespace(SOUNDS.getOrDefault(bedrock,bedrock));
        BuiltInRegistries.SOUND_EVENT.getOptional(id).ifPresent(event ->
                minecraft.getSoundManager().play(SimpleSoundInstance.forUI(event,(float)pitch,(float)volume)));
    }
    private Sprite resolve(String name) {
        var size = dimensions.getAsJsonArray(name);
        if (size != null) return new Sprite(ResourceLocation.fromNamespaceAndPath(BlockSurvivor.MODID,
                name.replaceFirst("^textures/", "textures/bedrock/")+".png"),size.get(0).getAsInt(),size.get(1).getAsInt());
        String file = name.substring(name.lastIndexOf('/')+1);
        String path = name.startsWith("textures/blocks/") ? "block/"+BLOCKS.getOrDefault(file,file) : "item/"+file;
        return new Sprite(ResourceLocation.withDefaultNamespace("textures/"+path+".png"),16,16);
    }
    public void sprite(String name,double x,double y,double width,double height,int border,boolean keepRatio,float red,float green,float blue,float alpha) {
        Sprite s=sprites.computeIfAbsent(name,this::resolve);
        if (keepRatio && border == 0) {
            double fit = Math.min(width / s.width, height / s.height);
            x += (width - s.width * fit) / 2;
            y += (height - s.height * fit) / 2;
            width = s.width * fit;
            height = s.height * fit;
        }
        int w=(int)Math.round(width),h=(int)Math.round(height);
        if (w<=0 || h<=0) return;
        var pose=graphics.pose();
        pose.pushPose(); pose.translate(x,y,0);
        boolean tint=red!=1 || green!=1 || blue!=1 || alpha!=1;
        if (tint) graphics.setColor(red,green,blue,alpha);
        // Text and panel draws can disable blending between sprites. The portrait PNGs
        // use partial alpha for their outlines, including nearly transparent fringe pixels.
        boolean enablePortraitBlend = name.startsWith("textures/survivor/portraits_large/")
                && !GL11.glIsEnabled(GL11.GL_BLEND);
        if (enablePortraitBlend) {
            RenderSystem.enableBlend();
            RenderSystem.defaultBlendFunc();
        }
        try {
            int b=Math.min(border, Math.min(Math.min(s.width,s.height)/2,Math.min(w,h)/2));
            if (b==0 || (w==s.width && h==s.height)) {
                graphics.blit(s.id,0,0,w,h,0,0,s.width,s.height,s.width,s.height);
            } else {
                int[] dx={0,b,w-b,w},dy={0,b,h-b,h},u={0,b,s.width-b,s.width},v={0,b,s.height-b,s.height};
                for(int i=0;i<3;i++) for(int j=0;j<3;j++)
                    if(dx[i+1]>dx[i] && dy[j+1]>dy[j])
                        graphics.blit(s.id,dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j],u[i],v[j],
                                u[i+1]-u[i],v[j+1]-v[j],s.width,s.height);
            }
        } finally {
            if (enablePortraitBlend) RenderSystem.disableBlend();
            if(tint)graphics.setColor(1,1,1,1);
            pose.popPose();
        }
    }
    private List<FormattedCharSequence> wrapLabel(String text, double width, double size) {
        int wrap = Math.max(1, (int)Math.floor(width / (size * 0.96)));
        return lines.computeIfAbsent(new LabelKey(text, wrap), key -> font.split(
                Component.literal(key.text).withStyle(style -> style.withFont(UI_FONT)), key.width));
    }
    public void label(String text,double x,double y,double w,double h,double size,String align,boolean shadow,
                      float red,float green,float blue,boolean resultLabel) {
        if(size<=0 || w<=0) return;
        // On small windows, use the spare room on the results panel for the 16-pixel CJK glyphs.
        // Test the wrapped height as well so longer reward and unlock messages still fit.
        if (resultLabel) {
            double nativeSize = 2.0 * viewportHeight / uiTarget.height;
            for (double candidate = Math.min(nativeSize, h / 9); candidate > size; candidate *= 0.9) {
                int count = wrapLabel(text, w, candidate).size();
                if ((count * 10 - 1) * candidate <= h) {
                    size = candidate;
                    break;
                }
            }
        }
        // Bedrock's Unicode labels have narrower advances than Java's bitmap provider.
        double horizontalScale=size * 0.96;
        double lineWidth=w/horizontalScale;
        var rows=wrapLabel(text,w,size);
        int color=0xff000000 | Math.round(255*red)<<16 | Math.round(255*green)<<8 | Math.round(255*blue);
        var pose=graphics.pose();
        pose.pushPose(); pose.translate(x,y,0);pose.scale((float)horizontalScale,(float)size,1);
        try {
            int line=0;
            for(var row:rows) {
                if(line>0 && line*10>=h/size)break;
                float offset=switch(align){case "center" -> (float)(lineWidth-font.width(row))/2;case "right" -> (float)(lineWidth-font.width(row));default -> 0;};
                graphics.drawString(font,row,offset,0.65f + line++*10,color,shadow);
            }
        } finally { pose.popPose(); }
    }
    private record Sprite(ResourceLocation id,int width,int height) {}
    private record LabelKey(String text,int width) {}
}
