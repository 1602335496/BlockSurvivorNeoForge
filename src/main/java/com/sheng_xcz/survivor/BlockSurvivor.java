package com.sheng_xcz.survivor;

import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.CreativeModeTabs;
import net.minecraft.world.item.Item;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.ModContainer;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredRegister;

@Mod(BlockSurvivor.MODID)
public final class BlockSurvivor {
    public static final String MODID = "blocksurvivor";
    public static final DeferredRegister.Items ITEMS = DeferredRegister.createItems(MODID);
    public static final DeferredRegister<CreativeModeTab> TABS = DeferredRegister.create(Registries.CREATIVE_MODE_TAB, MODID);

    public static final DeferredHolder<Item, SurvivorGameBook> GAME_BOOK = ITEMS.register("survivor_game",
            () -> new SurvivorGameBook(new Item.Properties().stacksTo(1)));
    public static final DeferredHolder<Item, Item> IRON_TICKET = ITEMS.registerSimpleItem("iron_ticket");
    public static final DeferredHolder<Item, Item> GOLD_TICKET = ITEMS.registerSimpleItem("gold_ticket");
    public static final DeferredHolder<Item, Item> DIAMOND_TICKET = ITEMS.registerSimpleItem("diamond_ticket");
    public static final DeferredHolder<CreativeModeTab, CreativeModeTab> TAB = TABS.register("main", () ->
            CreativeModeTab.builder()
                    .title(Component.translatable("itemGroup.blocksurvivor"))
                    .withTabsBefore(CreativeModeTabs.SPAWN_EGGS)
                    .icon(() -> GAME_BOOK.get().getDefaultInstance())
                    .displayItems((parameters, output) -> {
                        output.accept(GAME_BOOK.get());
                        output.accept(IRON_TICKET.get());
                        output.accept(GOLD_TICKET.get());
                        output.accept(DIAMOND_TICKET.get());
                    }).build());

    public BlockSurvivor(IEventBus modBus, ModContainer container) {
        ITEMS.register(modBus);
        TABS.register(modBus);
        modBus.addListener(ServerHooks::registerPayloads);
        NeoForge.EVENT_BUS.register(ServerHooks.class);
    }
}
