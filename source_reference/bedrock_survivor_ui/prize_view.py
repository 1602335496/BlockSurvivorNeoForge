# -*- coding: utf-8 -*-
"""Three redstone reels and the player's supply locker."""

from survivor.core import art, rewards
from survivor.ui.shop_view import Element, TEX


def layout():
    parts = []

    def image(name, rect, texture, layer=42, border=0):
        parts.append(Element(name, "image", rect, texture, layer, 1, "", border))

    def label(name, rect, scale=1.3, align="center"):
        x, y, w, h = rect
        inset = max(0, (h - scale * 10) / 2)
        parts.append(Element(name, "label", (x, y + inset, w, h - inset), "", 46, scale, align, 0))

    def button(name, rect, skin="char_button"):
        parts.append(Element(name, "button", rect, skin, 43, 1, "", 4))

    def caption(name, rect, skin="char_button"):
        button(name, rect, skin)
        label(name + "_text", rect)

    caption("draw_back", (27, 20, 102, 36))
    label("draw_title", (204, 14, 552, 52), 2.55)
    image("draw_machine", (26, 76, 550, 432), TEX + "char_toolbar", 41, 4)
    image("draw_locker", (591, 76, 343, 432), TEX + "char_stone", 41, 4)
    for i in range(3):
        x = 51 + i * 170
        caption("draw_ticket%d" % i, (x, 94, 159, 37))
        image("draw_frame%d" % i, (x + 14, 154, 131, 125), TEX + "tier0", 42, 3)
        image("draw_reel%d" % i, (x + 42, 179, 76, 76), art.GOLD_ICON, 44)
    label("draw_message", (42, 286, 517, 32), 1.65)
    label("draw_odds", (42, 317, 517, 24), 1.1)
    caption("draw_one", (52, 350, 239, 44), "char_go")
    caption("draw_ten", (306, 350, 243, 44), "char_go")
    label("draw_receipt", (52, 401, 495, 27), 1.12, "left")
    for i in range(10):
        x = 51 + 50 * i
        image("draw_rframe%d" % i, (x, 437, 45, 45), TEX + "tier0", 42, 3)
        image("draw_result%d" % i, (x + 6, 443, 33, 33), art.GOLD_ICON, 44)
    label("draw_bag_title", (607, 86, 312, 39), 1.85)
    label("draw_bag_hint", (602, 123, 322, 25), 1.08)
    for i, (prize, _) in enumerate(rewards.POOLS[0]):
        ico = rewards.PRIZES[prize][1]
        x, y = 605 + (i % 2) * 158, 172 + (i // 2) * 110
        button("draw_pack%d" % i, (x, y, 152, 79), "char_inset")
        image("draw_bag_icon%d" % i, (x + 7, y + 13, 35, 35), art.item_texture(ico), 44)
        label("draw_count%d" % i, (x + 44, y + 7, 106, 30), 1.18, "left")
        label("draw_effect%d" % i, (x + 6, y + 49, 140, 23), 1.06)
    label("draw_packed", (604, 434, 318, 44), 1.38)
    return parts


ELEMENTS = layout()


class Machine(object):
    def __init__(self, screen, config_factory, log):
        self.ui = screen
        self.config_factory = config_factory
        self.log = log
        self.locker = None
        self.counts = None
        self.owed = [0, 0, 0]
        self.sync_time = 0
        self.tier = 0
        self.origin = "home"
        self.spin = None
        self.message = ""
        self.queue = []
        self.pending = None
        self.delivery = ""

    def transact(self, action):
        try:
            if self.locker is None:
                self.locker = rewards.Locker(self.config_factory())
            return True, action(self.locker)
        except Exception as error:
            self.log("reward storage: %s" % error)
            self.message = "奖励存档暂不可用，请重试"
            return False, None

    def open(self):
        g = self.ui.game
        if g.state not in ("home", "over"):
            return
        self.origin = g.state
        self.message = ""
        self.delivery = ""
        self.counts = None
        self.spin = None
        g.state = "lottery"
        self.sync()
        g.sound_events.add("select")

    def back(self):
        if self.ui.game.state == "lottery":
            self.spin = None
            self.queue = []
            self.pending = None
            self.ui.game.state = self.origin

    def select(self, tier):
        if self.spin is None and self.ui.game.state == "lottery" and self.locker and not self.locker.data["order"]:
            self.tier = tier
            self.message = ""
            self.render()

    def sync(self):
        self.sync_time = 0
        ok, data = self.transact(lambda locker: locker.data)
        if ok:
            try:
                self.ui.request_tickets(data["earned"], data["order"])
            except Exception as error:
                self.log("ticket sync: %s" % error)

    def balance(self, event):
        if self.locker is None:
            return
        if event.get("error"):
            self.message = "背包同步中，请稍候"
        else:
            order = self.locker.data["order"]
            self.counts = event["counts"]
            self.owed = event["owed"]
            if order and event["receipt"] == order[0]:
                picks = event["picks"]
                ok, settled = self.transact(lambda locker: locker.settle(order[0], picks))
                if ok and settled and self.ui.game.state == "lottery":
                    self.tier = order[1]
                    if picks:
                        self.spin = 0.0
                        self.featured = max(picks, key=rewards.RANK.get)
                        self.stops = 0
                        self.message = "转轮启动"
                        self.ui.game.sound_events.add("trade")
                    else:
                        self.message = "背包里的%s不足，需要 %d 张" % (rewards.TICKETS[self.tier], order[2])
                        self.ui.game.sound_events.add("reject")
        if self.ui.game.state == "lottery" and self.ui.page == "lottery_page":
            self.render()
        elif self.ui.game.state == "over" and self.ui.page == "over_page":
            self.ui._render_over()

    def draw(self, count):
        if self.spin is not None or self.pending or self.queue or self.ui.game.state != "lottery":
            return
        ok, created = self.transact(lambda locker: locker.order(self.tier, count))
        if ok and created:
            self.message = "正在核对背包奖券"
            self.sync()
        self.render()

    def claim(self, index):
        if self.spin is not None or self.pending or self.ui.game.state != "lottery":
            return
        if not self.locker or not self.locker.data["stock"][index]:
            self.delivery = "暂无可领取的物品"
        else:
            receipt = self.locker.data["received"][index] + 1
            self.pending = (index, receipt)
            self.wait = 0
            self.delivery = "正在放入 MC 背包"
            try:
                self.ui.request_prize(index, receipt)
            except Exception as error:
                self.log("request prize: %s" % error)
                self.pending = None
                self.queue = []
                self.delivery = "领取未确认，点击物品重试"
        self.render()

    def delivered(self, event):
        index, receipt = event.get("index"), event.get("receipt")
        if self.pending != (index, receipt):
            return
        self.pending = None
        if event.get("result") == "ok":
            ok, saved = self.transact(lambda locker: locker.confirm_delivery(index, receipt))
            if ok and saved:
                self.delivery = "%s已放入 MC 背包" % rewards.PRIZES[index][0]
            else:
                self.queue = []
                self.delivery = "领取记录待同步，点击重试"
        else:
            self.queue = []
            self.delivery = ("背包已满，腾出空间后再领取" if event.get("result") == "full"
                             else "领取未确认，点击物品重试")
        if self.ui.game.state == "lottery":
            self.render()

    def tick(self, dt):
        if self.counts is None or (self.locker and self.locker.data["order"]):
            self.sync_time += dt
            if self.sync_time >= 3:
                self.sync()
        if self.spin is None:
            if self.pending:
                self.wait += dt
                if self.wait > 6:
                    self.queue = []
                    self.pending = None
                    self.delivery = "领取未确认，点击物品重试"
                    self.render()
            elif self.queue:
                self.claim(self.queue.pop(0))
            return
        self.spin += dt
        stops = sum(self.spin >= t for t in (.58, 1.02, 1.48))
        if stops != self.stops:
            self.ui.game.sound_events.add("select" if stops < 3 else "level")
        self.stops = stops
        if stops == 3:
            self.spin = None
            self.queue = list(self.locker.data["last"])
            self.message = "%s  %s" % (rewards.RARITIES[rewards.RANK[self.featured]], rewards.PRIZES[self.featured][0])
            self.render()
        else:
            self.reels()

    def reels(self):
        last = self.locker.data["last"] if self.locker else []
        pool = [idx for idx, _ in rewards.POOLS[self.tier]]
        for i in range(3):
            offset = 0
            if self.spin is not None:
                if i < self.stops:
                    index = self.featured
                else:
                    # Move each symbol down inside its window before the next symbol arrives.
                    phase = self.spin * (8.5 - i * .8)
                    offset = int(34 * (phase % 1)) - 17
                    index = pool[(int(phase) + i) % len(pool)]
            elif last and all(p in pool for p in last):
                index = max(last, key=rewards.RANK.get)
            else:
                index = pool[i]
            self.ui._sprite("draw_reel%d" % i, art.item_texture(rewards.PRIZES[index][1]))
            self.ui._move("draw_reel%d" % i, 93 + i * 170, 179 + offset, 76, 76)
            self.ui._sprite("draw_frame%d" % i, TEX + "tier%d" % rewards.RANK[index])

    def render(self):
        u = self.ui
        for part in ELEMENTS:
            u._vis(part.name, True)
        u._vis("draw_backdrop", True)
        data = self.locker.data if self.locker else {"stock": [0]*len(rewards.PRIZES), "last": [], "order": []}
        u._text("draw_title", "红石抽奖机")
        u._text("draw_back_text", "< 返回")
        u._text("draw_bag_title", rewards.TICKETS[self.tier] + "奖池")
        u._text("draw_bag_hint", "抽中即发放 · 点击物品补领")
        for i, name in enumerate(rewards.TICKETS):
            prefix = "§a> " if i == self.tier else "§7"
            u._text("draw_ticket%d_text" % i, "%s%s ×%s" % (prefix, name, self.counts[i] if self.counts is not None else "…"))
        u._text("draw_message", self.message or "选择奖券，启动转轮")
        u._text("draw_odds", "消耗 MC 背包中的" + rewards.TICKETS[self.tier])
        for name, cost, label in (("draw_one", 1, "单抽"), ("draw_ten", 10, "十连抽")):
            prefix = "§7" if self.spin is not None or self.pending or self.queue or data["order"] or self.counts is None or self.counts[self.tier] < cost else "§f"
            u._text(name + "_text", "%s%s · %d 张" % (prefix, label, cost))
        last = data["last"] if self.spin is None else []
        u._text("draw_receipt", ("最近一次 · 抽中 %d 件原版物品" % len(last)) if last else
                ("转轮停稳后揭晓" if self.spin is not None else "对局结算获得实物奖券，也可从创造栏拿取"))
        for i in range(10):
            u._vis("draw_result%d" % i, i < len(last))
            u._vis("draw_rframe%d" % i, i < len(last))
            if i < len(last):
                prize = last[i]
                u._sprite("draw_result%d" % i, art.item_texture(rewards.PRIZES[prize][1]))
                u._sprite("draw_rframe%d" % i, TEX + "tier%d" % rewards.RANK[prize])
        for slot, (prize, chance) in enumerate(rewards.POOLS[self.tier]):
            name, icon, _ = rewards.PRIZES[prize]
            shown = data["stock"][prize] - (data["last"].count(prize) if self.spin is not None else 0)
            u._sprite("draw_bag_icon%d" % slot, art.item_texture(icon))
            u._text("draw_count%d" % slot, name)
            u._text("draw_effect%d" % slot, "%d%% · %s" % (chance, "§a待领 %d" % shown if shown else "待领 0"))
        hint = "背包空间不足，尚有 %d 张券待发" % sum(self.owed) if any(self.owed) else "奖品可在当前 MC 世界使用"
        u._text("draw_packed", self.delivery or hint)
        self.reels()
