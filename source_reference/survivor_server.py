# -*- coding: utf-8 -*-
"""
方块幸存者 · 服务端系统
------------------------------------------------------------------
游戏本体在客户端的 2D 界面里跑，服务端只负责：
  * 首次进存档时发「游戏书」
  * /survivor 指令打开游戏、/survivorend 强制关闭
  * 玩家在玩的时候：锁住移动、给保命状态、关掉后原地放回并播报成绩
这样即使界面出问题，也不会把玩家丢进虚空或卡住。
"""

import random
import mod.server.extraServerApi as serverApi
from survivor.core import rewards, ticket_inventory, player_save

ServerSystem = serverApi.GetServerSystemCls()
factory = serverApi.GetEngineCompFactory()
levelId = serverApi.GetLevelId()
engine_ns = serverApi.GetEngineNamespace()
engine_sys = serverApi.GetEngineSystemName()

MOD = "survivor"
CLIENT_SYS = "survivor_client"
ITEM_ID = "sheng_xcz:survivor_game"


class survivor_server(ServerSystem):

    def __init__(self, namespace, systemName):
        ServerSystem.__init__(self, namespace, systemName)
        print("[survivor] server system init")
        self.extra = None
        try:
            self.extra = factory.CreateExtraData(levelId)
        except Exception as e:
            print("[survivor] ExtraData 不可用: %s" % e)
        self.locked = {}
        self.player_records = {}
        self._listen()

    def _listen(self):
        pairs = [
            (engine_ns, engine_sys, "ClientLoadAddonsFinishServerEvent", self.OnLoadDone),
            (engine_ns, engine_sys, "CustomCommandTriggerServerEvent", self.OnCommand),
            (engine_ns, engine_sys, "DamageEvent", self.OnDamage),
            (engine_ns, engine_sys, "HealthChangeBeforeServerEvent", self.OnHealthChange),
            (engine_ns, engine_sys, "PlayerHungerChangeServerEvent", self.OnHungerChange),
            (engine_ns, engine_sys, "DelServerPlayerEvent", self.OnLeave),
            (MOD, CLIENT_SYS, "survivor_lock_req", self.OnLockReq),
            (MOD, CLIENT_SYS, "survivor_open_req", self.OnOpenReq),
            (MOD, CLIENT_SYS, "survivor_player_save", self.OnPlayerSave),
            (MOD, CLIENT_SYS, "survivor_prize_claim", self.OnPrizeClaim),
            (MOD, CLIENT_SYS, "survivor_tickets", self.OnTickets),
        ]
        for ns, sy, ev, fn in pairs:
            try:
                self.ListenForEvent(ns, sy, ev, self, fn)
            except Exception as e:
                print("[survivor] 监听 %s 失败: %s" % (ev, e))

    # ------------------------------------------------------------ 工具
    def _chat(self, pid, text):
        try:
            factory.CreateMsg(pid).NotifyOneMessage(pid, text, "§f")
            return True
        except Exception:
            return False

    def _foot(self, eid):
        try:
            return factory.CreatePos(eid).GetFootPos()
        except Exception:
            return None

    def _dim(self, eid):
        try:
            d = factory.CreateDimension(eid).GetEntityDimensionId()
            if isinstance(d, int):
                return d
        except Exception:
            pass
        return 0

    def _move_lock(self, pid, lock):
        variants = [
            lambda: factory.CreateGame(pid).SetMoveLock(lock),
            lambda: factory.CreateGame(levelId).SetMoveLock(pid, lock),
            lambda: factory.CreatePlayer(pid).SetMoveLock(lock),
        ]
        for fn in variants:
            try:
                fn()
                return True
            except Exception:
                continue
        return False

    # ------------------------------------------------------------ 进存档发道具
    def OnLoadDone(self, event):
        try:
            pid = event.get("playerId")
        except Exception:
            return
        if not pid:
            return
        self._give_book(pid, 0)

    def _give_book(self, pid, attempt):
        if pid not in serverApi.GetPlayerList():
            return
        has_book = self._has_item(pid)
        if has_book is None:
            if attempt < 5:
                factory.CreateGame(levelId).AddTimer(1.0, self._give_book, pid, attempt + 1)
            return
        if has_book:
            return
        self._deliver_book(pid)

    def _deliver_book(self, pid):
        item = {"newItemName": ITEM_ID, "count": 1, "newAuxValue": 0}
        try:
            ok = factory.CreateItem(pid).SpawnItemToPlayerInv(item, pid)
            if ok:
                self._chat(pid, "§6[方块幸存者] §f游戏书已放入背包，手持右键即可开始")
                return True
            pos = self._foot(pid)
            dropped = pos and self.CreateEngineItemEntity(item, self._dim(pid), pos)
            if dropped and str(dropped) != "-1":
                self._chat(pid, "§6[方块幸存者] §f背包已满，游戏书已掉落在脚边")
                return True
        except Exception as e:
            print("[survivor] game book: %s" % e)
        self._chat(pid, "游戏书发放失败，请稍后输入 /survivorbook 重试")
        return False

    def _has_item(self, pid):
        try:
            inventory = serverApi.GetMinecraftEnum().ItemPosType.INVENTORY
            slots = factory.CreateItem(pid).GetPlayerAllItems(inventory, False)
            if slots is not None and len(slots) >= 36:
                return any(item and item.get("newItemName") == ITEM_ID
                           for item in slots[:36])
        except Exception as e:
            print("[survivor] inventory read: %s" % e)
        return None

    def OnTickets(self, event):
        pid = event.get("__id__")
        if pid not in self.player_records:
            return
        earned, order = event.get("earned"), event.get("order")
        if not isinstance(earned, (list, tuple)) or len(earned) != 3 or any(type(n) != int or n < 0 for n in earned):
            return
        if not isinstance(order, (list, tuple)) or (order and (
                len(order) != 3 or any(type(n) != int for n in order) or
                order[0] < 1 or order[1] not in (0, 1, 2) or order[2] not in (1, 10))):
            return
        try:
            desk = ticket_inventory.TicketInventory(self.player_records[pid], factory.CreateItem(pid),
                       serverApi.GetMinecraftEnum().ItemPosType.INVENTORY, pid, random)
            result = desk.exchange(earned, order)
        except Exception as error:
            print("[survivor] ticket inventory: %s" % error)
            result = {"error": True}
        self.NotifyToClient(pid, "survivor_ticket_balance", result)

    def OnPrizeClaim(self, event):
        pid = event.get("__id__")
        if pid not in self.player_records:
            return
        index, number = event.get("index"), event.get("receipt")
        if type(index) != int or not 0 <= index < len(rewards.PRIZES) or type(number) != int or number < 1:
            return
        try:
            result = self._deliver_prize(pid, index, number)
        except Exception as error:
            print("[survivor] prize delivery: %s" % error)
            result = "retry"
        self.NotifyToClient(pid, "survivor_prize_receipt",
                            {"index": index, "receipt": number, "result": result})

    def _deliver_prize(self, pid, index, number):
        extra = self.player_records[pid]
        key = "survivor_prize_v1_%d" % index
        record = extra.GetExtraData(key) or {}
        done = record.get("done", 0)
        if number <= done:
            return "ok"
        if number != done + 1:
            return "retry"
        if not extra.legacy:
            tickets = extra.GetExtraData(ticket_inventory.KEY) or {}
            if number > tickets.get("won", [0] * len(rewards.PRIZES))[index]:
                return "retry"

        item_id = rewards.PRIZES[index][2]
        inventory = factory.CreateItem(pid)
        slots = inventory.GetPlayerAllItems(serverApi.GetMinecraftEnum().ItemPosType.INVENTORY, True)
        if not slots or len(slots) < 36:
            return "retry"
        if "slot" in record:
            # Recover if the item was written but the acknowledgement was interrupted.
            slot, before = record["slot"], record["before"]
            current = slots[slot] or {}
            if current.get("newItemName") == item_id and current.get("count") == before + 1:
                return "ok" if extra.SetExtraData(key, {"done": number}) else "retry"
        slot = None
        before = 0
        for i, item in enumerate(slots[:36]):
            if not item or item.get("newItemName") == "minecraft:air":
                if slot is None:
                    slot = i
            elif (item.get("newItemName") == item_id and 0 < item.get("count", 0) < 64
                  and not any(item.get(k) for k in ("newAuxValue", "customTips", "extraId", "userData", "enchantData", "modEnchantData"))):
                slot, before = i, item["count"]
                break
        if slot is None:
            return "full"
        if not extra.SetExtraData(key, {"done": done, "slot": slot, "before": before}):
            return "retry"
        if before:
            ok = inventory.SetInvItemNum(slot, before + 1)
        else:
            ok = inventory.SpawnItemToPlayerInv({"newItemName": item_id, "newAuxValue": 0, "count": 1}, pid, slot)
        if not ok:
            return "retry"
        return "ok" if extra.SetExtraData(key, {"done": number}) else "retry"

    # ------------------------------------------------------------ 指令
    def OnCommand(self, event):
        try:
            command = event.get("command")
        except Exception:
            return
        pid = None
        try:
            pid = event.get("origin", {}).get("entityId")
        except Exception:
            pid = None
        if pid not in serverApi.GetPlayerList():
            return
        if command == "survivorunlockall":
            host = serverApi.GetHostPlayerId()
            if not host or pid != host:
                if pid and str(pid) != "-1":
                    self._chat(pid, "只有房主可以解锁全部角色")
                event["return_failed"] = True
                return
            args = event.get("args") or []
            targets = args[0].get("value") if args else None
            if targets is None:
                targets = [pid]
            if (not isinstance(targets, (list, tuple)) or len(targets) != 1
                    or targets[0] not in serverApi.GetPlayerList()):
                event["return_failed"] = True
                self._chat(pid, "请指定一位在线玩家")
                return
            target = targets[0]
            try:
                saved = self._record(target).SetExtraData(player_save.ACCESS, True)
            except Exception:
                saved = False
            if saved:
                self.NotifyToClient(target, "survivor_character_access", {"all": True})
                self._chat(target, "§a你在本世界的全部角色已永久解锁")
                if target != host:
                    self._chat(host, "§a已为指定玩家解锁全部角色")
            else:
                event["return_failed"] = True
                self._chat(host, "角色解锁未保存，请稍后重试")
            return
        if command == "survivor":
            self._open(pid)
        elif command == "survivorbook":
            if not self._deliver_book(pid):
                event["return_failed"] = True
        elif command == "survivorend":
            self._close(pid, force=True)

    def _record(self, pid):
        if pid not in self.player_records:
            self.player_records[pid] = player_save.WorldRecord(
                self.extra, factory.CreateExtraData(pid), pid == serverApi.GetHostPlayerId())
        return self.player_records[pid]

    def OnOpenReq(self, event):
        pid = event.get("__id__")
        if pid in serverApi.GetPlayerList():
            self._open(pid)

    def OnPlayerSave(self, event):
        record = self.player_records.get(event.get("__id__"))
        if record is not None:
            record.update(event)

    def _open(self, pid):
        if pid in self.locked:
            return
        try:
            self.NotifyToClient(pid, "survivor_open", self._record(pid).snapshot())
        except Exception as e:
            self._chat(pid, "角色存档暂时无法读取，请重新打开游戏书")
            print("[survivor] 通知客户端打开失败: %s" % e)

    def _close(self, pid, force=False):
        self._unlock(pid)
        if force:
            try:
                self.NotifyToClient(pid, "survivor_force_close", {})
            except Exception:
                pass

    # ------------------------------------------------------------ 锁 / 解锁
    def OnLockReq(self, event):
        pid = event.get("__id__")
        if pid not in self.player_records:
            return
        if event.get("score_only"):
            self._announce_score(pid, event)
            return
        try:
            on = int(event.get("on", 0))
        except Exception:
            on = 0
        if on:
            self._lock(pid)
        else:
            self._unlock(pid, event)

    def OnDamage(self, event):
        if event.get("entityId") in self.locked:
            event["damage"] = 0
            event["knock"] = False

    def OnHealthChange(self, event):
        if event.get("entityId") in self.locked and event["to"] < event["from"]:
            event["cancel"] = True

    def OnHungerChange(self, event):
        if event.get("playerId") in self.locked and event["hunger"] < event["hungerBefore"]:
            event["cancel"] = True

    def OnLeave(self, event):
        pid = event.get("id")
        self.locked.pop(pid, None)
        self.player_records.pop(pid, None)

    def _lock(self, pid):
        if pid in self.locked:
            return
        self.locked[pid] = {"pos": self._foot(pid), "dim": self._dim(pid)}
        self._move_lock(pid, True)

    def _unlock(self, pid, info=None):
        record = self.locked.pop(pid, None)
        if record is None:
            return
        self._move_lock(pid, False)
        if record["pos"] and self._dim(pid) == record["dim"]:
            try:
                factory.CreatePos(pid).SetFootPos(record["pos"])
            except Exception:
                pass
        self._announce_score(pid, info)

    def _announce_score(self, pid, info):
        if isinstance(info, dict) and info.get("score") is not None:
            self._chat(pid, "§6[方块幸存者] §f本局：第 §e%s§f 波 · 击杀 §e%s§f · 得分 §e%s"
                       % (info.get("wave", "-"), info.get("kills", "-"), info.get("score")))
            if info.get("best") is not None:
                self._chat(pid, "§7历史最高分：§e%s" % info.get("best"))

    def Destroy(self):
        for pid in list(self.locked):
            self._unlock(pid)
        try:
            self.UnListenAllEvents()
        except Exception:
            pass
