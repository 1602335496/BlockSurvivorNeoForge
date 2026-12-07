package com.sheng_xcz.survivor;

import com.google.gson.*;
import net.minecraft.commands.Commands;
import net.minecraft.commands.arguments.EntityArgument;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.neoforge.event.RegisterCommandsEvent;
import net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent;
import net.neoforged.neoforge.event.entity.player.PlayerEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;
import net.neoforged.neoforge.network.PacketDistributor;
import net.neoforged.neoforge.network.event.RegisterPayloadHandlersEvent;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public final class ServerHooks {
    private static final String DATA = "blocksurvivor";
    private static final String PROGRESS = "survivor_character_progress_v1";
    private static final String LOCKER = "survivor_supply_locker_v1";
    private static final String PRE_GAME_INVULNERABLE = "pre_game_invulnerable";
    private static final Map<UUID, LockSnapshot> LOCKED = new HashMap<>();
    private static final int[][] POOLS = {{0,1,6,3},{7,8,2,9},{5,4,10,11}};
    private static final int[][] WEIGHTS = {{40,30,20,10},{40,30,20,10},{45,30,20,5}};
    private static final String[] PRIZES = {"bread","coal","emerald","iron_ingot","golden_apple","diamond",
            "copper_ingot","gold_ingot","lapis_lazuli","experience_bottle","netherite_scrap","netherite_ingot"};

    private ServerHooks() {}

    public static void registerPayloads(RegisterPayloadHandlersEvent event) {
        var registrar = event.registrar("2");
        registrar.playToClient(Payloads.GameEvent.TYPE, Payloads.GameEvent.CODEC,
                (msg, ctx) -> ClientNetwork.receive(msg));
        registrar.playToServer(Payloads.Action.TYPE, Payloads.Action.CODEC, (msg, ctx) -> {
            if (ctx.player() instanceof ServerPlayer player && LOCKED.containsKey(player.getUUID())) handle(player, msg);
        });
    }

    @SubscribeEvent
    public static void registerCommands(RegisterCommandsEvent event) {
        event.getDispatcher().register(Commands.literal("survivor").executes(ctx -> {
            openGame(ctx.getSource().getPlayerOrException()); return 1;
        }));
        event.getDispatcher().register(Commands.literal("survivorbook").executes(ctx -> {
            return giveGameBook(ctx.getSource().getPlayerOrException()) ? 1 : 0;
        }));
        event.getDispatcher().register(Commands.literal("survivorend").executes(ctx -> {
            var player = ctx.getSource().getPlayerOrException();
            send(player, "close", new JsonObject());
            unlock(player);
            return 1;
        }));
        event.getDispatcher().register(Commands.literal("survivorunlockall").requires(s -> s.hasPermission(2))
                .executes(ctx -> { unlockCharacters(ctx.getSource().getPlayerOrException()); return 1; })
                .then(Commands.argument("players", EntityArgument.players()).executes(ctx -> {
                    var players = EntityArgument.getPlayers(ctx, "players");
                    players.forEach(ServerHooks::unlockCharacters);
                    return players.size();
                })));
    }

    @SubscribeEvent
    public static void onLogin(PlayerEvent.PlayerLoggedInEvent event) {
        if (!(event.getEntity() instanceof ServerPlayer player)) return;
        if (!LOCKED.containsKey(player.getUUID())) restoreProtection(player);
        if (!player.getInventory().contains(stack -> stack.is(BlockSurvivor.GAME_BOOK.get()))) {
            giveGameBook(player);
        }
    }

    private static boolean giveGameBook(ServerPlayer player) {
        Item book = BlockSurvivor.GAME_BOOK.get();
        if (insert(player, book, 1) == 1) {
            player.displayClientMessage(Component.translatable("message.blocksurvivor.book_received"), false);
            return true;
        }
        var dropped = player.drop(new ItemStack(book), false);
        if (dropped != null) dropped.setTarget(player.getUUID());
        player.displayClientMessage(Component.translatable(dropped == null
                ? "message.blocksurvivor.book_failed" : "message.blocksurvivor.book_dropped"), false);
        return dropped != null;
    }

    private static void unlockCharacters(ServerPlayer player) {
        tag(player).putBoolean("all_characters", true);
        player.displayClientMessage(Component.literal("本世界的全部方块幸存者角色已解锁。"), false);
        JsonObject access = new JsonObject();
        access.addProperty("all", true);
        if (LOCKED.containsKey(player.getUUID())) send(player, "access", access);
    }

    public static void openGame(ServerPlayer player) {
        if (LOCKED.containsKey(player.getUUID())) return;
        tag(player).putBoolean(PRE_GAME_INVULNERABLE, player.isInvulnerable());
        LOCKED.put(player.getUUID(), new LockSnapshot(player.level(), player.getX(), player.getY(),
                player.getZ(), player.getFoodData().getFoodLevel()));
        player.setInvulnerable(true);
        JsonObject profile = new JsonObject();
        var data = tag(player);
        profile.addProperty("all", data.getBoolean("all_characters"));
        for (String key : new String[]{PROGRESS, LOCKER}) {
            if (data.contains(key)) profile.add(key, JsonParser.parseString(data.getString(key)));
        }
        send(player, "open", profile);
    }

    private static void handle(ServerPlayer player, Payloads.Action msg) {
        if (msg.kind().equals("close")) { unlock(player); return; }
        try {
            JsonObject data = JsonParser.parseString(msg.data()).getAsJsonObject();
            switch (msg.kind()) {
                case "save" -> {
                    String key = data.get("key").getAsString();
                    if ((key.equals(PROGRESS) || key.equals(LOCKER)) && data.get("value") instanceof JsonObject value
                            && value.size() <= 64 && msg.data().length() <= 10000) tag(player).putString(key, value.toString());
                }
                case "survivor_tickets" -> exchange(player, data);
                case "survivor_prize_claim" -> claim(player, data);
            }
        } catch (JsonParseException | IllegalStateException | ClassCastException | NumberFormatException | NullPointerException ignored) {
            // Ignore malformed messages; a normal client retries from its saved receipt.
        }
    }

    private static void exchange(ServerPlayer player, JsonObject request) {
        JsonArray earned = request.getAsJsonArray("earned"), order = request.getAsJsonArray("order");
        if (earned.size() != 3 || (order.size() != 0 && order.size() != 3)) return;
        int[] targets = new int[3];
        for (int i = 0; i < 3; i++) targets[i] = Math.max(0, earned.get(i).getAsInt());
        int number = 0, tier = 0, cost = 0;
        if (!order.isEmpty()) {
            number = order.get(0).getAsInt(); tier = order.get(1).getAsInt(); cost = order.get(2).getAsInt();
            if (tier < 0 || tier > 2 || (cost != 1 && cost != 10)) return;
        }
        Item[] tickets = {BlockSurvivor.IRON_TICKET.get(), BlockSurvivor.GOLD_TICKET.get(), BlockSurvivor.DIAMOND_TICKET.get()};
        CompoundTag state = tag(player);
        int[] issued = vector(state, "issued", 3);
        JsonArray owed = new JsonArray();
        for (int i = 0; i < tickets.length; i++) {
            int due = Math.max(0, targets[i] - issued[i]);
            int inserted = insert(player, tickets[i], due);
            issued[i] += inserted;
            due -= inserted;
            owed.add(due);
        }
        state.putIntArray("issued", issued);
        if (!order.isEmpty() && number == state.getInt("receipt") + 1) {
            int[] picks = new int[0];
            if (count(player, tickets[tier]) >= cost) {
                picks = new int[cost];
                int[] won = vector(state, "won", PRIZES.length);
                for (int i = 0; i < cost; i++) {
                    int roll = player.getRandom().nextInt(100), slot = 0;
                    while (roll >= WEIGHTS[tier][slot]) roll -= WEIGHTS[tier][slot++];
                    picks[i] = POOLS[tier][slot]; won[picks[i]]++;
                }
                int remaining = cost;
                for (ItemStack stack : player.getInventory().items) {
                    if (remaining == 0) break;
                    if (stack.is(tickets[tier])) {
                        int used = Math.min(stack.getCount(), remaining);
                        stack.shrink(used); remaining -= used;
                    }
                }
                state.putIntArray("won", won);
            }
            state.putInt("receipt", number);
            state.putIntArray("picks", picks);
        }
        JsonObject result = new JsonObject();
        JsonArray counts = new JsonArray(), picks = new JsonArray();
        for (Item ticket : tickets) counts.add(count(player, ticket));
        for (int p : state.getIntArray("picks")) picks.add(p);
        result.add("counts", counts); result.add("owed", owed); result.add("picks", picks);
        result.addProperty("receipt", state.getInt("receipt"));
        send(player, "balance", result);
    }

    private static void claim(ServerPlayer player, JsonObject request) {
        int index = request.get("index").getAsInt(), receipt = request.get("receipt").getAsInt();
        if (index < 0 || index >= PRIZES.length || receipt < 1) return;
        var state = tag(player);
        int[] delivered = vector(state, "delivered", PRIZES.length), won = vector(state, "won", PRIZES.length);
        String result = "invalid";
        if (receipt <= delivered[index]) result = "ok";
        else if (receipt == delivered[index] + 1 && receipt <= won[index]) {
            Item item = BuiltInRegistries.ITEM.get(ResourceLocation.withDefaultNamespace(PRIZES[index]));
            if (insert(player, item, 1) == 1) {
                delivered[index] = receipt;
                state.putIntArray("delivered", delivered);
                result = "ok";
            } else result = "full";
        }
        JsonObject reply = new JsonObject();
        reply.addProperty("index", index); reply.addProperty("receipt", receipt); reply.addProperty("result", result);
        send(player, "delivery", reply);
    }

    private static int[] vector(CompoundTag tag, String key, int length) {
        return java.util.Arrays.copyOf(tag.getIntArray(key), length);
    }
    /** Fill matching stacks before empty main-inventory slots, also in creative mode. */
    private static int insert(ServerPlayer player, Item item, int requested) {
        int left = requested;
        var inventory = player.getInventory();
        var plain = new ItemStack(item);
        for (ItemStack stack : inventory.items) {
            if (left == 0) break;
            if (!ItemStack.isSameItemSameComponents(stack, plain)) continue;
            int delta = Math.min(left, Math.max(0, stack.getMaxStackSize() - stack.getCount()));
            stack.grow(delta);
            left -= delta;
        }
        for (int i = 0; i < inventory.items.size() && left > 0; i++) {
            if (!inventory.items.get(i).isEmpty()) continue;
            int delta = Math.min(left, plain.getMaxStackSize());
            inventory.setItem(i, new ItemStack(item, delta));
            left -= delta;
        }
        if (left != requested) inventory.setChanged();
        return requested - left;
    }
    private static int count(ServerPlayer player, Item item) {
        return player.getInventory().items.stream().filter(s -> s.is(item)).mapToInt(ItemStack::getCount).sum();
    }
    private static void send(ServerPlayer player, String kind, JsonObject data) {
        PacketDistributor.sendToPlayer(player, new Payloads.GameEvent(kind, data.toString()));
    }
    @SubscribeEvent public static void onDamage(LivingIncomingDamageEvent event) {
        if (event.getEntity() instanceof ServerPlayer p && LOCKED.containsKey(p.getUUID())) event.setCanceled(true);
    }
    @SubscribeEvent public static void onPlayerTick(PlayerTickEvent.Post event) {
        if (!(event.getEntity() instanceof ServerPlayer p)) return;
        LockSnapshot snap = LOCKED.get(p.getUUID());
        if (snap == null) return;
        p.setDeltaMovement(0, 0, 0);
        p.getFoodData().setFoodLevel(snap.foodLevel());
        if (p.level() == snap.level() && p.distanceToSqr(snap.x(), snap.y(), snap.z()) > .001)
            p.teleportTo(snap.x(), snap.y(), snap.z());
    }
    @SubscribeEvent public static void onLogout(PlayerEvent.PlayerLoggedOutEvent event) {
        if (event.getEntity() instanceof ServerPlayer player) unlock(player);
    }
    @SubscribeEvent public static void onClone(PlayerEvent.Clone event) {
        if (event.getOriginal() instanceof ServerPlayer original && LOCKED.remove(original.getUUID()) != null) {
            if (event.getEntity() instanceof ServerPlayer replacement) {
                replacement.setInvulnerable(tag(original).getBoolean(PRE_GAME_INVULNERABLE));
            }
            restoreProtection(original);
        }
        if (event.getOriginal().getPersistentData().contains(DATA))
            event.getEntity().getPersistentData().put(DATA, event.getOriginal().getPersistentData().getCompound(DATA).copy());
    }
    @SubscribeEvent public static void onDimensionChange(PlayerEvent.PlayerChangedDimensionEvent event) {
        if (event.getEntity() instanceof ServerPlayer player && LOCKED.containsKey(player.getUUID())) {
            unlock(player);
            send(player, "close", new JsonObject());
        }
    }
    @SubscribeEvent public static void onStop(net.neoforged.neoforge.event.server.ServerStoppedEvent event) {
        LOCKED.clear();
    }
    private static void restoreProtection(ServerPlayer player) {
        CompoundTag state = tag(player);
        if (state.contains(PRE_GAME_INVULNERABLE)) {
            player.setInvulnerable(state.getBoolean(PRE_GAME_INVULNERABLE));
            state.remove(PRE_GAME_INVULNERABLE);
        }
    }
    private static void unlock(ServerPlayer player) {
        LockSnapshot snap = LOCKED.remove(player.getUUID());
        if (snap == null) return;
        restoreProtection(player);
        player.getFoodData().setFoodLevel(snap.foodLevel());
        if (player.level() == snap.level()) player.teleportTo(snap.x(), snap.y(), snap.z());
    }
    private static CompoundTag tag(ServerPlayer player) {
        CompoundTag root = player.getPersistentData();
        if (!root.contains(DATA)) root.put(DATA, new CompoundTag());
        return root.getCompound(DATA);
    }
    private record LockSnapshot(Level level, double x, double y, double z, int foodLevel) {}
}
