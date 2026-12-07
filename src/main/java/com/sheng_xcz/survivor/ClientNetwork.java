package com.sheng_xcz.survivor;

import net.minecraft.client.Minecraft;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.fml.event.lifecycle.FMLClientSetupEvent;
import net.neoforged.neoforge.network.PacketDistributor;

@EventBusSubscriber(modid = BlockSurvivor.MODID, value = Dist.CLIENT)
public final class ClientNetwork {
    private ClientNetwork() {}

    @SubscribeEvent
    public static void prepareGame(FMLClientSetupEvent event) {
        GameRuntime.loading();
    }

    public static void receive(Payloads.GameEvent event) {
        Minecraft mc = Minecraft.getInstance();
        if (event.kind().equals("open")) {
            if (!(mc.screen instanceof SurvivorScreen)) mc.setScreen(new SurvivorScreen(event.data()));
        } else if (mc.screen instanceof SurvivorScreen screen) {
            if (event.kind().equals("close")) screen.closeFromServer();
            else screen.receive(event);
        }
    }

    public static void send(String kind, String data) {
        PacketDistributor.sendToServer(new Payloads.Action(kind, data));
    }
}
