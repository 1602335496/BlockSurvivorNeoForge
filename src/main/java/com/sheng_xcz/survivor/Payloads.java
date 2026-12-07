package com.sheng_xcz.survivor;

import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.network.codec.ByteBufCodecs;
import net.minecraft.network.codec.StreamCodec;
import net.minecraft.network.protocol.common.custom.CustomPacketPayload;
import net.minecraft.resources.ResourceLocation;

public final class Payloads {
    private Payloads() {}

    public record GameEvent(String kind, String data) implements CustomPacketPayload {
        public static final Type<GameEvent> TYPE = new Type<>(id("game_event"));
        public static final StreamCodec<RegistryFriendlyByteBuf, GameEvent> CODEC = StreamCodec.composite(
                ByteBufCodecs.stringUtf8(32), GameEvent::kind, ByteBufCodecs.stringUtf8(32767), GameEvent::data, GameEvent::new);
        @Override public Type<GameEvent> type() { return TYPE; }
    }

    public record Action(String kind, String data) implements CustomPacketPayload {
        public static final Type<Action> TYPE = new Type<>(id("game_action"));
        public static final StreamCodec<RegistryFriendlyByteBuf, Action> CODEC = StreamCodec.composite(
                ByteBufCodecs.stringUtf8(32), Action::kind, ByteBufCodecs.stringUtf8(32767), Action::data, Action::new);
        @Override public Type<Action> type() { return TYPE; }
    }

    private static ResourceLocation id(String path) {
        return ResourceLocation.fromNamespaceAndPath(BlockSurvivor.MODID, path);
    }
}