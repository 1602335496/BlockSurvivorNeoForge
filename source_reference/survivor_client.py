# -*- coding: utf-8 -*-
"""
方块幸存者 · 客户端系统
------------------------------------------------------------------
  * 注册 / 打开 / 关闭 2D 游戏界面（HUD 型 UI，这样才能收到按键事件）
  * 记录 WASD / 方向键的按下状态，供界面读取
  * 右键游戏书、服务端指令都能开局
  * 关闭时通知服务端解锁移动、恢复位置
"""

import mod.client.extraClientApi as clientApi
from survivor.core import progression, player_save

ClientSystem = clientApi.GetClientSystemCls()
engine_ns = clientApi.GetEngineNamespace()
engine_sys = clientApi.GetEngineSystemName()

MOD = "survivor"
SERVER_SYS = "survivor_server"
UI_KEY = "survivor_main"
UI_CLS = "survivor.ui.survivor_main.survivor_main"
UI_DEF = "survivor_main.survivor_main"
ITEM_ID = "sheng_xcz:survivor_game"



def _dbg(msg):
    print("[survivor/client] %s" % msg)


class survivor_client(ClientSystem):

    def __init__(self, namespace, systemName):
        ClientSystem.__init__(self, namespace, systemName)
        print("[survivor] client system init")
        self.local_id = None
        try:
            self.local_id = clientApi.GetLocalPlayerId()
        except Exception:
            pass
        self.keys = set()
        self.pressed = set()
        self.registered = False
        self.game_screen = None
        self.all_characters = False
        self.character_profile = progression.Profile()
        self.game_config = None
        self._listen()

    def _listen(self):
        pairs = [
            (engine_ns, engine_sys, "UiInitFinished", self.OnUiInitFinished),
            (engine_ns, engine_sys, "ClientItemTryUseEvent", self.OnItemTryUse),
            (engine_ns, engine_sys, "OnKeyPressInGame", self.OnKeyPress),
            (engine_ns, engine_sys, "GameRenderTickEvent", self.OnRenderFrame),
            (MOD, SERVER_SYS, "survivor_character_access", self.OnCharacterAccess),
            (MOD, SERVER_SYS, "survivor_open", self.OnServerOpen),
            (MOD, SERVER_SYS, "survivor_force_close", self.OnServerClose),
            (MOD, SERVER_SYS, "survivor_prize_receipt", self.OnPrizeReceipt),
            (MOD, SERVER_SYS, "survivor_ticket_balance", self.OnTickets),
        ]
        for ns, sy, ev, fn in pairs:
            try:
                self.ListenForEvent(ns, sy, ev, self, fn)
            except Exception as e:
                print("[survivor] 监听 %s 失败: %s" % (ev, e))

    # ------------------------------------------------------------ UI
    def OnCharacterAccess(self, event):
        self.all_characters = bool(event.get("all"))
        if self.game_screen and self.game_screen.page == "character_page":
            self.game_screen._render_char_picker()

    def OnPrizeReceipt(self, event):
        if self.game_screen is not None:
            self.game_screen.machine.delivered(event)

    def OnTickets(self, event):
        if self.game_screen is not None:
            self.game_screen.machine.balance(event)

    def OnRenderFrame(self, event):
        if self.game_screen is not None:
            self.game_screen.render_frame()

    def OnUiInitFinished(self, event):
        if self.registered:
            return
        try:
            clientApi.RegisterUI(MOD, UI_KEY, UI_CLS, UI_DEF)
            self.registered = True
            _dbg("RegisterUI ok: %s" % UI_DEF)
        except Exception as e:
            _dbg("RegisterUI FAIL: %s" % e)

    def is_open(self):
        try:
            return clientApi.GetUI(MOD, UI_KEY) is not None
        except Exception:
            return False

    def open_game(self, notify=True):
        if self.is_open():
            return False
        self.NotifyToServer("survivor_open_req", {})
        return True

    def _show_game(self):
        if not self.registered:
            self.OnUiInitFinished(None)
        try:
            if clientApi.PushScreen(MOD, UI_KEY) is None and not self.is_open():
                return False
        except Exception as e:
            print("[survivor] 打开界面失败: %s" % e)
            return False
        self.keys.clear()
        self.pressed.clear()
        self._notify_lock(True)
        _dbg("open_game done")
        return True

    def close_game(self):
        ui = None
        try:
            ui = clientApi.GetUI(MOD, UI_KEY)
        except Exception:
            ui = None
        if ui is None:
            return
        try:
            clientApi.PopScreen()
        except Exception as e:
            print("[survivor] 关闭界面失败: %s" % e)

    # ------------------------------------------------------------ 事件
    def OnItemTryUse(self, event):
        if event.get("playerId", clientApi.GetLocalPlayerId()) != clientApi.GetLocalPlayerId():
            return
        item = {}
        try:
            item = event.get("itemDict") or {}
        except Exception:
            item = {}
        name = ""
        try:
            name = item.get("newItemName") or item.get("itemName") or ""
        except Exception:
            name = ""
        if name != ITEM_ID:
            return
        self.open_game(True)

    def OnServerOpen(self, event):
        if self.is_open():
            return
        local = clientApi.GetEngineCompFactory().CreateConfigClient(clientApi.GetLevelId())
        self.game_config = player_save.ClientRecord(local, event, self.NotifyToServer)
        self.character_profile = progression.Profile()
        self.all_characters = bool(event.get("all"))
        self._show_game()

    def OnServerClose(self, event):
        self.close_game()

    def OnKeyPress(self, event):
        try:
            key = int(str(event.get("key")))
            down = str(event.get("isDown")) == "1"
        except Exception:
            return
        if down:
            if key not in self.keys:
                self.pressed.add(key)
            self.keys.add(key)
        else:
            self.keys.discard(key)

    def is_key_down(self, code):
        return code in self.keys

    def take_presses(self):
        presses = self.pressed
        self.pressed = set()
        return presses

    # ------------------------------------------------------------ 与界面/服务端通信
    def on_game_closed(self):
        """界面 Destroy 时回调：清理按键状态并通知服务端解锁"""
        self.keys.clear()
        self.pressed.clear()
        self._notify_lock(False)

    def report_score(self, score, wave, kills):
        try:
            comp = self.game_config
            best = comp.GetConfigData("survivor_best", False) or 0
            if score > best and comp.SetConfigData("survivor_best", score, False):
                best = score
        except Exception:
            best = None
        try:
            self.NotifyToServer("survivor_lock_req",
                                {"score_only": True, "score": score, "wave": wave,
                                 "kills": kills, "best": best})
        except Exception:
            pass

    def _notify_lock(self, on):
        try:
            self.NotifyToServer("survivor_lock_req", {"on": 1 if on else 0})
        except Exception as e:
            print("[survivor] 通知服务端失败: %s" % e)

    def Destroy(self):
        try:
            self.UnListenAllEvents()
        except Exception:
            pass
