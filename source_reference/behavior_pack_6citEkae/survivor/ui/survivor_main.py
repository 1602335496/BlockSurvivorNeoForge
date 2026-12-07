# -*- coding: utf-8 -*-
"""方块幸存者 · MC 界面适配层

把 survivor/core/engine.py 的模拟状态画成 Minecraft 风格的 JSON UI：
  * 960x540 设计画布，等比居中缩放（控件位置/字号都按 k 缩放）
  * 世界层用贴图池（敌人/子弹/材料/飘字），HUD 用心形血量、物品槽热键栏
  * 角色选择 / 升级 4 选 1 / 商店 / 属性 / 结算 全是 MC 灰面板风格
"""

import math
import time
from collections import deque

import mod.client.extraClientApi as clientApi

from survivor.core import art, rewards, progression
from survivor.core import engine as E
from survivor.core import tables as T
from survivor.ui import battle_art
from survivor.ui import shop_view, upgrade_view, pause_view
from survivor.ui import catalog, sound, prize_view, stick_layout
from survivor.ui import layout as L
from survivor.ui.label_scales import SCALES

ScreenNode = clientApi.GetScreenNodeCls()
factory = clientApi.GetEngineCompFactory()
levelId = clientApi.GetLevelId()

MOD = "survivor"
CLIENT_SYS = "survivor_client"
FRAME_CONFIG = "survivor_battle_framerate"
SOUND_CONFIG = "survivor_sound"
VOLUMES = (100, 65, 35, 0)
# Python 2 on Windows exposes the high-resolution elapsed clock as time.clock.
CLOCK = getattr(time, "perf_counter", None) or (
    time.clock if clientApi.GetPlatform() == 0 else time.time)


def _dbg(msg):
    print("[survivor/ui] %s" % msg)


def _names():
    return HUD_NAMES + WORLD_NAMES


def _hud_names():
    hud = ["wave_panel", "wave_text", "time_text", "hp_bg", "hp_fill", "hp_text", "mat_icon", "mat_text",
           "lvl_text", "xp_bg", "xp_fill", "kill_text", "notice",
           "btn_pause", "btn_pause_text", "stick_base", "stick_knob", "stick_hit",
           "floor"]
    for i in range(L.HOTBAR_SLOTS):
        hud += ["weapon_slot%d" % i, "weapon_ico%d" % i, "weapon_lv%d" % i]
    return hud


def _world_names():
    names = ["player", "hotbar_next"]
    for prefix, count in (("battle_weapon", L.BATTLE_WEAPON_SLOTS),
                          ("attack", L.ATTACK_SLOTS), ("impact", L.IMPACT_SLOTS)):
        names.extend(prefix + str(i) for i in range(count))
    for i in range(L.ENEMY_SLOTS):
        names.append("enemy%d" % i)
    for i in range(L.BULLET_SLOTS):
        names.append("bullet%d" % i)
    names.extend("ground%d" % i for i in range(L.GROUND_SLOTS))
    for i in range(L.DMG_SLOTS):
        names.append("dmg%d" % i)
    return names


def _menu_names():
    common = ["menu_dim", "menu_panel", "menu_title", "menu_hint", "menu_close",
              "menu_close_text"]
    ups = ["up_backdrop"] + [part.name for part in upgrade_view.ELEMENTS]
    shop = ["shop_backdrop"] + [part.name for part in shop_view.ELEMENTS]
    pause = ["pause_dim"] + [part.name for part in pause_view.ELEMENTS]
    over = ["over_panel", "over_title", "over_info", "btn_endless", "btn_endless_text", "btn_again",
            "btn_again_text", "btn_quit", "btn_quit_text", "btn_prizes", "btn_prizes_text"]
    return common, ups, shop, pause, over


MENU_COMMON, UP_ROWS, SHOP, PAUSE, OVER = _menu_names()
HUD_NAMES = _hud_names()
WORLD_NAMES = _world_names()
HOME_NAMES = ("home_matte",) + tuple(L.HOME) + tuple(name + "_text" for name in L.HOME_BUTTONS)
CATALOG_SLOTS = (("catalog_slot", L.catalog_slot_rect), ("catalog_icon", L.catalog_icon_rect))
CATALOG_NAMES = ("catalog_matte",) + tuple(L.CATALOG) + tuple(
    name + "_text" for name in L.CATALOG_BUTTONS) + tuple(
    prefix + str(i) for prefix, _ in CATALOG_SLOTS for i in range(L.CATALOG_SLOTS))
CHAR_CHILD_PATHS = {"char_tile%d" % i: "char_hit%d/default" % i
                    for i in range(L.CHAR_SLOTS)}
CHAR_NAMES = ("char_backdrop",) + tuple(L.CHAR_PICKER) + tuple(
    name + "_text" for name in L.CHAR_BUTTONS) + tuple(
    prefix + str(i) for i in range(L.CHAR_SLOTS)
    for prefix in ("char_icon", "char_hit")) + tuple(
    prefix + str(i) for i in range(L.CHAR_GEAR_SLOTS)
    for prefix in ("char_gear_icon", "char_gear_hit")) + tuple(CHAR_CHILD_PATHS)
START_CHOICES = (
    ("start_choice_slot", L.start_weapon_slot_rect),
    ("start_choice_hit", L.start_weapon_slot_rect),
    ("start_choice_icon", L.start_weapon_icon_rect),
    ("start_choice_name", L.start_weapon_name_rect),
)
START_NAMES = ("start_backdrop",) + tuple(L.START_PICKER) + tuple(
    name + "_text" for name in L.START_BUTTONS) + tuple(
    prefix + str(i) for i in range(L.CHAR_GEAR_SLOTS)
    for prefix in ("start_gear_slot", "start_gear_icon")) + tuple(
    prefix + str(i) for i in range(L.START_WEAPON_SLOTS + 1)
    for prefix, _ in START_CHOICES)
PAGE_NAMES = {
    "stick_editor": tuple(stick_layout.EDITOR),
    "lottery_page": ["draw_backdrop"] + [part.name for part in prize_view.ELEMENTS],
    "home_page": HOME_NAMES,
    "catalog_page": CATALOG_NAMES,
    "world_page": WORLD_NAMES, "character_page": CHAR_NAMES,
    "select_page": START_NAMES,
    "upgrade_page": UP_ROWS, "shop_page": SHOP, "pause_page": PAUSE,
    "over_page": OVER,
}
PAGE_BY_STATE = {
    "lottery": "lottery_page",
    "home": "home_page",
    "catalog": "catalog_page",
    "char": "character_page", "weapon": "select_page", "wave": "world_page",
    "levelup": "upgrade_page", "shop": "shop_page", "over": "over_page",
}

# 每类控件的设计坐标（从 layout 里推导，保证和 JSON 一致）
def _rects():
    H = L.HUD
    r = {"player": (0, 0, L.PLAYER_SIZE, L.PLAYER_SIZE)}
    r.update(L.HOME)
    r.update(stick_layout.EDITOR)
    r.update(L.CATALOG)
    for name in L.CATALOG_BUTTONS:
        r[name + "_text"] = L.catalog_label_rect(name)
    for prefix, rect in CATALOG_SLOTS:
        for i in range(L.CATALOG_SLOTS):
            r[prefix + str(i)] = rect(i)
    for k in ("wave_panel", "wave_text", "time_text", "hp_bg", "hp_fill", "hp_text", "mat_icon", "mat_text",
              "lvl_text", "xp_bg", "xp_fill", "kill_text", "notice",
              "btn_pause", "stick_base", "stick_knob"):
        r[k] = H[k]
    r["stick_hit"] = H["stick_base"]
    r["hotbar_next"] = H["hotbar_next"]
    for i in range(L.HOTBAR_SLOTS):
        x = H["hotbar_x"] + i * H["hotbar_step"]
        y = H["hotbar_y"]
        r["weapon_slot%d" % i] = (x, y, H["hotbar_size"], H["hotbar_size"])
        r["weapon_ico%d" % i] = (x + 4, y + 4, H["hotbar_size"] - 8,
                                 H["hotbar_size"] - 8)
        r["weapon_lv%d" % i] = (x + 2, y + H["hotbar_size"] - 16,
                                H["hotbar_size"] - 7, 14)
    for i in range(L.ENEMY_SLOTS):
        r["enemy%d" % i] = (0, 0, 32, 32)
    for i in range(L.BULLET_SLOTS):
        r["bullet%d" % i] = (0, 0, 14, 14)
    for i in range(L.GROUND_SLOTS):
        r["ground%d" % i] = (0, 0, 14, 14)
    for i in range(L.DMG_SLOTS):
        r["dmg%d" % i] = (0, 0, 80, 18)
    # menus
    r["menu_panel"] = L.MENU_PANEL
    r["menu_title"] = L.MENU_TITLE
    r["menu_hint"] = L.MENU_HINT
    r["menu_close"] = L.MENU_CLOSE
    r.update(L.START_PICKER)
    for i in range(L.START_WEAPON_SLOTS + 1):
        for prefix, rect in START_CHOICES:
            r[prefix + str(i)] = rect(i)
    for i in range(L.CHAR_GEAR_SLOTS):
        r["start_gear_slot%d" % i] = L.start_gear_rect(i)
        r["start_gear_icon%d" % i] = L.start_gear_icon_rect(i)
    r.update(L.CHAR_PICKER)
    for i in range(L.CHAR_SLOTS):
        r["char_hit%d" % i] = L.char_slot_rect(i)
        r["char_icon%d" % i] = L.char_icon_rect(i)
    for i in range(L.CHAR_GEAR_SLOTS):
        r["char_gear_hit%d" % i] = L.char_gear_rect(i)
        r["char_gear_icon%d" % i] = L.char_gear_icon_rect(i)
    r.update((part.name, part.rect) for part in upgrade_view.ELEMENTS)
    r.update((part.name, part.rect) for part in prize_view.ELEMENTS)
    r.update((part.name, part.rect) for part in shop_view.ELEMENTS)
    r.update((part.name, part.rect) for part in pause_view.ELEMENTS)
    r["over_panel"] = L.OVER_PANEL
    r["over_title"] = L.OVER_TITLE
    r["over_info"] = L.OVER_INFO
    r["btn_endless"] = L.BTN_ENDLESS
    r["btn_prizes"] = L.BTN_PRIZES
    r["btn_again"] = L.BTN_AGAIN
    r["btn_quit"] = L.BTN_QUIT
    text_buttons = L.CHAR_BUTTONS + L.START_BUTTONS + ("btn_pause", "menu_close",
                    
                    "btn_again", "btn_quit", "btn_endless", "btn_prizes")
    for name in text_buttons:
        r[name + "_text"] = L.button_label_rect(*r[name])
    for name in L.HOME_BUTTONS:
        r[name + "_text"] = L.home_label_rect(name)
    return r


RECTS = _rects()
FONT_BASE = dict(SCALES)
FONT_BASE.update((name + "_text", 1.35) for name in stick_layout.BUTTONS)
FONT_BASE.update(stick_instruction=1.45, stick_scale=1.35)
FONT_BASE.update((part.name, part.scale) for view in (shop_view, upgrade_view, pause_view, prize_view)
                 for part in view.ELEMENTS if part.kind == "label")


class survivor_main(ScreenNode):

    def __init__(self, namespace, name, param):
        ScreenNode.__init__(self, namespace, name, param)
        self.ctrl = {}
        self.img = {}
        self.lbl = {}
        self.btn = {}
        self.vis = {}
        self.txt = {}
        self.spr = {}
        self.alpha = {}
        self.font = {}
        self.pos = {}
        self.design_rects = {}
        self.design_fonts = {}
        self.page = None
        self.page_control = None
        self.k = 1.0
        self.ox = 0.0
        self.oy = 0.0
        self.screen_w = 960
        self.screen_h = 540
        self.game = E.Game(seed=int(time.time()))
        self.ground_slots = [None] * L.GROUND_SLOTS
        self.enemy_slots = [None] * L.ENEMY_SLOTS
        self.enemy_slot_frame = None
        self.batch_visibility = False
        self.visibility_dirty = False
        self.catalog_category = 0
        self.catalog_sort = 0
        self.catalog_entries = []
        self.catalog_page = 0
        self.catalog_slot = 0
        self.catalog_tier = 0
        self.timer = None
        self.running = False
        self.frame = 0
        self.last_t = CLOCK()
        self.motion_history = deque()
        self.display_camera = None
        self.last_draw = None
        self.last_render_event = None
        self.target_fps = 120
        self.sound_volume = VOLUMES[0]
        self.sound_player = None
        self.machine = prize_view.Machine(self, lambda: clientApi.GetSystem(MOD, CLIENT_SYS).game_config, _dbg)
        self.next_draw = None
        self.measured_fps = None
        self.frame_gaps = deque()
        self.sample_start = None
        self.sample_frames = 0
        self.hud_t = 0.0
        self.char_page = 0
        self.char_gear_page = 0
        self.char_gear_options = ()
        self.gear_hold = None
        self.wep_page = 0
        self.wep_index = 0
        self.start_picks = []
        self.difficulty = 1
        self.sel_char = None
        self.fusion_members = []
        self.profile = progression.Profile()
        self.run_unlocks = []
        self.paused = False
        self.pause_mode = None
        self.pause_hold = None
        self.damage_numbers = True
        self.item_page = 0
        self.shop_weapon_page = 0
        self.shop_selected_weapon = None
        self.shop_secondary = False
        self.shop_group = self.pause_group = None
        self.move_x = 0.0
        self.move_y = 0.0
        self.stick_active = False
        self.stick_layout = stick_layout.DEFAULT
        self.stick_draft = None
        self.stick_vec = (0.0, 0.0)
        self.mouse_input = None
        self.stick_touch_moved = False
        self.stick_sampled = False
        self.stick_pending = None
        self.last_click = 0.0
        self.enemy_tex = {}
        self.col = {}
        self.msg = ""
        self.msg_t = 0.0

    # ------------------------------------------------------------ 生命周期
    def Create(self):
        _dbg("Create")
        try:
            saved = factory.CreateConfigClient(levelId).GetConfigData(stick_layout.CONFIG, True)
            self.stick_layout = stick_layout.load(saved)
        except Exception as e:
            _dbg("read joystick: %s" % e)
        try:
            saved = factory.CreateConfigClient(levelId).GetConfigData(FRAME_CONFIG, True)
            if isinstance(saved, dict) and saved.get("fps") in (60, 120):
                self.target_fps = saved["fps"]
        except Exception as e:
            _dbg("read frame setting: %s" % e)
        try:
            saved = factory.CreateConfigClient(levelId).GetConfigData(SOUND_CONFIG, True)
            if isinstance(saved, dict) and saved.get("volume") in VOLUMES:
                self.sound_volume = saved["volume"]
        except Exception as e:
            _dbg("read volume: %s" % e)
        try:
            self.sound_player = sound.SoundPlayer(factory.CreateCustomAudio(levelId),
                                                   clientApi.GetLocalPlayerId(), _dbg)
        except Exception as e:
            _dbg("create audio: %s" % e)
        base_names = HUD_NAMES + MENU_COMMON
        self._collect(base_names, "/root/")
        self._layout()
        self._bind(base_names)
        try:
            if clientApi.GetPlatform() == 0:
                self.mouse_input = factory.CreateActorMotion(clientApi.GetLocalPlayerId())
        except Exception:
            pass
        self._bind_stick()
        self._hide_vanilla_hud(True)
        system = clientApi.GetSystem(MOD, CLIENT_SYS)
        if system is not None and hasattr(system, "character_profile"):
            self.profile = system.character_profile
        self._reset_game("home")
        self._sync_page()
        system = clientApi.GetSystem(MOD, CLIENT_SYS)
        if system is not None:
            system.game_screen = self
            self.machine.sync()
        _dbg("Create done controls=%d" % len(self.ctrl))

    def _show_static_hud(self, visible):
        for name in ("wave_text", "time_text", "hp_bg", "hp_fill", "hp_text", "mat_text", "lvl_text",
                     "kill_text", "notice", "wave_panel", "mat_icon", "xp_bg",
                     "xp_fill", "stick_base", "stick_knob", "stick_hit",
                     "btn_pause", "btn_pause_text"):
            self._vis(name, visible)
        self._vis("floor", True)
        for i in range(L.HOTBAR_SLOTS):
            self._vis("weapon_slot%d" % i, visible)
            if not visible:
                self._vis("weapon_ico%d" % i, False)
                self._vis("weapon_lv%d" % i, False)

    def Destroy(self):
        self._checkpoint()
        self.running = False
        self._stop_timer()
        self._hide_vanilla_hud(False)
        try:
            system = clientApi.GetSystem(MOD, CLIENT_SYS)
            if system:
                if system.game_screen is self:
                    system.game_screen = None
                system.on_game_closed()
        except Exception as e:
            _dbg("close notify fail %s" % e)

    def _hide_vanilla_hud(self, hide):
        for fn in ("HideCrossHairGUI", "HideSlotBarGui"):
            try:
                getattr(clientApi, fn)(hide)
            except Exception:
                pass

    # ------------------------------------------------------------ 控件收集
    def _collect(self, names, parent_path):
        for name in names:
            try:
                c = self.GetBaseUIControl(parent_path + CHAR_CHILD_PATHS.get(name, name))
            except Exception:
                c = None
            if c is None:
                continue
            self.ctrl[name] = c
            try:
                i = c.asImage()
                if i is not None:
                    self.img[name] = i
            except Exception:
                pass
            try:
                l = c.asLabel()
                if l is not None:
                    self.lbl[name] = l
            except Exception:
                pass
            try:
                b = c.asButton()
                if b is not None:
                    self.btn[name] = b
            except Exception:
                pass
        _dbg("controls=%d img=%d lbl=%d btn=%d" % (
            len(self.ctrl), len(self.img), len(self.lbl), len(self.btn)))

    def _wanted_page(self):
        if self.paused:
            if self.pause_mode == "stick_editor":
                return "stick_editor"
            return "catalog_page" if self.pause_mode == "catalog" else "pause_page"
        return PAGE_BY_STATE[self.game.state]

    def _sync_page(self):
        page = self._wanted_page()
        if page == self.page:
            return
        previous = self.page
        self._checkpoint()
        if previous == "shop_page":
            self.shop_selected_weapon = None
            self.shop_group = None
        self.motion_history.clear()
        self.last_draw = None
        self.last_render_event = None
        self.next_draw = None
        self.sample_start = None
        if previous == "world_page":
            if not self.paused:
                self.display_camera = None
            self.ground_slots = [None] * L.GROUND_SLOTS
            self.enemy_slots = [None] * L.ENEMY_SLOTS
            self.enemy_slot_frame = None
        if page == "world_page":
            self.frame_gaps.clear()
            self.measured_fps = None
        if previous == "character_page":
            self._clear_gear_hold()
        if previous == "pause_page":
            self._clear_pause_hold()
        if self.page_control is not None:
            if not self.RemoveChildControl(self.page_control):
                raise RuntimeError("could not remove UI page " + previous)
            for name in PAGE_NAMES[previous]:
                for cache in (self.ctrl, self.img, self.lbl, self.btn, self.vis,
                              self.txt, self.spr, self.font, self.pos, self.col, self.alpha,
                              self.design_rects, self.design_fonts):
                    cache.pop(name, None)
        self.page = None
        self.page_control = None
        parent = self.GetBaseUIControl("/root")
        if parent is None:
            raise RuntimeError("survivor UI root missing")
        control = self.CreateChildControl("survivor_main." + page, page, parent, False)
        if control is None:
            raise RuntimeError("could not create UI page " + page)
        self.page_control = control
        self.page = page
        self.UpdateScreen(True)
        names = PAGE_NAMES[page]
        self._collect(names, "/root/" + page + "/")
        self._layout()
        self._bind(names)
        if page == "character_page":
            for i in range(L.CHAR_GEAR_SLOTS):
                self._bind_gear_slot(i)
        elif page == "pause_page":
            for stem in ("weapon", "item"):
                self._bind_pause_inventory(stem)
        self._on_state_change()
        _dbg("page %s mounted" % page)

    def _layout(self, force=True):
        try:
            w, h = factory.CreateGame(levelId).GetScreenSize()
            size = int(w), int(h)
        except Exception:
            size = self.screen_w, self.screen_h
        if min(size) <= 0:
            size = self.screen_w, self.screen_h
        if not force:
            if size == (self.screen_w, self.screen_h):
                return False
            self._clear_gear_hold()
            self._clear_pause_hold()
            if self.stick_active:
                self._stick_up()
        self.screen_w, self.screen_h = size
        k = min(self.screen_w / float(L.DESIGN_W), self.screen_h / float(L.DESIGN_H))
        self.k = k
        self.ox = (self.screen_w - L.DESIGN_W * k) / 2.0
        self.oy = (self.screen_h - L.DESIGN_H * k) / 2.0
        for name in self.ctrl:
            rect = self.design_rects.get(name, RECTS.get(name))
            if not rect:
                continue
            x, y, w2, h2 = rect
            if name == "home_scene":
                x, y, w2, h2 = RECTS[name]
                cover = max(self.screen_w / float(w2), self.screen_h / float(h2)) / k
                w2, h2 = w2 * cover, h2 * cover
                x, y = (L.DESIGN_W - w2) / 2.0, (L.DESIGN_H - h2) / 2.0
            self._move(name, x, y, w2, h2, force=True)
        for name in self.lbl:
            if name in FONT_BASE:
                self._font(name, self.design_fonts.get(name, FONT_BASE[name]))
        self._place_stick()
        _dbg("layout %dx%d k=%.3f" % (self.screen_w, self.screen_h, k))
        return True

    def _font(self, name, base):
        lbl = self.lbl.get(name)
        if lbl is None:
            return
        self.design_fonts[name] = base
        val = base * self.k
        if self.font.get(name) == val:
            return
        try:
            lbl.SetTextFontSize(val)
            self.font[name] = val
        except Exception:
            pass

    def _move(self, name, x, y, w, h, force=False):
        c = self.ctrl.get(name)
        if c is None:
            return
        self.design_rects[name] = (x, y, w, h)
        k = self.k
        sx = self.ox + x * k
        sy = self.oy + y * k
        sw = max(1.0, w * k)
        sh = max(1.0, h * k)
        pos = (sx, sy)
        size = (int(math.ceil(sw)), int(math.ceil(sh))) if name in FONT_BASE else (int(sw), int(sh))
        previous_pos, previous_size = self.pos.get(name, (None, None))
        if force or previous_pos != pos:
            try:
                c.SetPosition(pos)
            except Exception:
                pass
        if force or previous_size != size:
            try:
                c.SetSize(size, name in self.btn)
            except Exception:
                pass
        self.pos[name] = (pos, size)

    def _vis(self, name, on):
        on = bool(on)
        if self.vis.get(name) == on:
            return
        c = self.ctrl.get(name)
        if c is None:
            return
        try:
            c.SetVisible(on, not self.batch_visibility)
            self.vis[name] = on
            if self.batch_visibility:
                self.visibility_dirty = True
        except Exception:
            pass

    def _text(self, name, s):
        if self.txt.get(name) == s:
            return
        lbl = self.lbl.get(name)
        if lbl is None:
            return
        try:
            lbl.SetText(s.replace("%", "％"))
            self.txt[name] = s
        except Exception:
            pass

    def _sprite(self, name, path):
        if self.spr.get(name) == path:
            return
        img = self.img.get(name)
        if img is None:
            return
        try:
            img.SetSprite(path)
            self.spr[name] = path
        except Exception:
            pass

    def _color(self, name, rgba, key=None):
        cache_key = (name, key if key is not None else rgba)
        if self.col.get(name) == cache_key[1]:
            return
        img = self.img.get(name)
        if img is None:
            return
        try:
            img.SetSpriteColor(rgba[:3])
            self.col[name] = cache_key[1]
        except Exception:
            pass

    def _alpha(self, name, a):
        img = self.img.get(name)
        if img is None or self.alpha.get(name) == a:
            return
        try:
            img.SetAlpha(a)
            self.alpha[name] = a
        except Exception:
            pass

    # ------------------------------------------------------------ 输入绑定
    def _bind(self, names):
        defs = []
        if "draw_back" in names:
            for i in range(len(rewards.TICKETS)):
                defs.append(("draw_ticket%d" % i, lambda idx=i: self.machine.select(idx)))
            for i in range(len(rewards.POOLS[0])):
                defs.append(("draw_pack%d" % i, lambda idx=i: self.machine.claim(rewards.POOLS[self.machine.tier][idx][0])))
            defs.extend((("draw_back", self.machine.back), ("draw_one", lambda: self.machine.draw(1)),
                         ("draw_ten", lambda: self.machine.draw(10))))
        for i in range(L.START_WEAPON_SLOTS + 1):
            defs.append(("start_choice_hit%d" % i, lambda idx=i: self._pick_start_weapon(idx)))
        for i in range(L.CHAR_SLOTS):
            defs.append(("char_hit%d" % i, lambda idx=i: self._pick_char(idx)))
        defs += [
            ("stick_smaller", lambda: self._resize_stick(-10)),
            ("stick_larger", lambda: self._resize_stick(10)),
            ("stick_reset", self._reset_stick_layout),
            ("stick_cancel", lambda: self._finish_stick_editor(False)),
            ("stick_save", lambda: self._finish_stick_editor(True)),
            ("home_play", self._enter_character_picker),
            ("home_catalog", self._open_catalog),
            ("home_prizes", self.machine.open),
            ("btn_prizes", self.machine.open),
            ("home_exit", self._quit),
            ("home_fps", self._toggle_framerate),
            ("catalog_back", self._close_catalog),
            ("catalog_sort", self._sort_catalog),
            ("catalog_prev", lambda: self._catalog_flip(-1)),
            ("catalog_next", lambda: self._catalog_flip(1)),
            ("catalog_tier", self._catalog_cycle_tier),
            ("menu_close", self._menu_close),
            ("start_back", self._menu_close),
            ("start_prev", lambda: self._page(-1)),
            ("start_next", lambda: self._page(1)),
            ("start_confirm", self._start_with_weapon),
            ("char_back", self._menu_close),
            ("char_confirm", self._confirm_char),
            ("char_fuse", lambda: self._change_fusion_member(1)),
            ("char_remove", lambda: self._change_fusion_member(-1)),
            ("char_prev", lambda: self._page(-1)),
            ("char_next", lambda: self._page(1)),
            ("char_diff_minus", lambda: self._diff(-1)),
            ("char_diff_plus", lambda: self._diff(1)),
            ("char_gear_prev", lambda: self._gear_page(-1)),
            ("char_gear_next", lambda: self._gear_page(1)),
        ]
        if "catalog_back" in names:
            for i, name in enumerate(L.CATALOG_TABS):
                defs.append((name, lambda index=i: self._change_catalog_category(index)))
            for i in range(L.CATALOG_SLOTS):
                defs.append(("catalog_slot%d" % i, lambda index=i: self._pick_catalog_slot(index)))
        for i in range(4):
            defs.append(("up_hit%d" % i, lambda idx=i: self._click_upgrade(idx)))
        for i in range(4):
            defs.append(("shop_hit%d" % i, lambda idx=i: self._click_shop(idx)))
            defs.append(("shop_lock%d" % i, lambda idx=i: self._click_lock(idx)))
        for i in range(shop_view.WEAPON_SLOTS):
            defs.append(("shop_whit%d" % i, lambda idx=i: self._select_shop_weapon(idx)))
        defs += [
            ("hotbar_next", self._next_hotbar_page),
            ("btn_reroll", self._click_reroll),
            ("btn_go", self._click_go),
            ("shop_primary", lambda: self._shop_tab(False)),
            ("shop_secondary", lambda: self._shop_tab(True)),
            ("shop_sets", self._toggle_shop_sets),
            ("shop_items_page", lambda: self._shop_inventory_page(False)),
            ("shop_weapons_page", lambda: self._shop_inventory_page(True)),
            ("shop_merge", self._merge_shop_weapon),
            ("shop_sell", self._sell_shop_weapon),
            ("pause_primary", lambda: self._pause_tab(False)),
            ("pause_secondary", lambda: self._pause_tab(True)),
            ("pause_sets", self._toggle_pause_sets),
            ("pause_sort", self._pause_sort),
            ("pause_item_page", lambda: self._pause_flip(False)),
            ("pause_weapon_page", lambda: self._pause_flip(True)),
            ("btn_endless", self._enter_endless),
            ("btn_again", self._restart),
            ("btn_quit", self._return_home),
            ("btn_pause", self._toggle_pause),
        ]
        for i in range(len(pause_view.ACTIONS)):
            defs.append(("pause_action%d" % i, lambda idx=i: self._pause_action(idx)))
        for name, fn in defs:
            if name not in names:
                continue
            b = self.btn.get(name)
            if b is None:
                continue
            try:
                b.AddTouchEventParams({"isSwallow": True})
            except Exception:
                pass
            try:
                b.SetButtonTouchUpCallback(self._wrap(name, fn))
            except Exception as e:
                _dbg("bind %s fail %s" % (name, e))

    def _wrap(self, name, fn):
        def cb(args):
            now = time.time()
            if now - self.last_click < 0.18:
                return
            self.last_click = now
            try:
                fn()
            except Exception as e:
                _dbg("click %s err %s" % (name, e))
        return cb

    def _bind_gear_slot(self, idx):
        self._bind_hold("char_gear_hit%d" % idx, lambda args: self._gear_down(idx),
                        lambda args: self._gear_up(idx), lambda args: self._gear_move(idx, args))

    def _bind_hold(self, name, down, release, move):
        button = self.btn.get(name)
        if button is None:
            return
        button.AddTouchEventParams({"isSwallow": True})
        button.SetButtonTouchDownCallback(down)
        button.SetButtonTouchUpCallback(release)
        for method, callback in (("SetButtonTouchCancelCallback", release),
                                 ("SetButtonScreenExitCallback", release),
                                 ("SetButtonTouchMoveCallback", move)):
            try:
                getattr(button, method)(callback)
            except Exception as e:
                _dbg("hold %s %s fail %s" % (name, method, e))

    def _bind_pause_inventory(self, stem):
        def down(args):
            self._clear_pause_hold()
            if self.paused and self.page == "pause_page" and self.pause_mode is None:
                slot = self._pause_slot_at(stem, args)
                if slot is not None:
                    self.pause_hold = (stem, slot, CLOCK())

        def release(args):
            if self.pause_hold and self.pause_hold[0] == stem:
                self._clear_pause_hold()

        def move(args):
            if self.pause_hold and self.pause_hold[0] == stem:
                if self._pause_slot_at(stem, args) != self.pause_hold[1]:
                    self._clear_pause_hold()

        self._bind_hold("pause_" + stem + "_hold", down, release, move)

    def _pause_slot_at(self, stem, args):
        point = self._stick_pos(args)
        if point is None:
            return None
        x, y = point
        count = pause_view.WEAPONS if stem == "weapon" else pause_view.ITEMS
        for i in range(count):
            slot = "pause_%s_slot%d" % (stem, i)
            if self.vis.get(slot):
                (left, top), (w, h) = self.pos[slot]
                if left <= x < left + w and top <= y < top + h:
                    return i
        return None

    def _clear_pause_hold(self):
        self.pause_hold = None
        for name in pause_view.TIP:
            self._vis(name, False)

    def _update_pause_hold(self):
        if self.pause_hold is None or self.vis.get("pause_tip"):
            return
        stem, slot, start = self.pause_hold
        if CLOCK() - start < L.CHAR_GEAR_HOLD_SECONDS:
            return
        start_index = (self.pause_weapon_page * pause_view.WEAPONS if stem == "weapon"
                       else self.pause_item_page * pause_view.ITEMS)
        entries = pause_view.inventory(self.game, stem, self.pause_rarity)
        info = pause_view.equipment_detail(self.game, stem, entries[start_index + slot])
        self._sprite("pause_tip_icon", info.icon)
        self._text("pause_tip_name", info.name)
        self._text("pause_tip_meta", "§a" + info.meta)
        self._text("pause_tip_body", info.info.replace("%", "％"))
        self._text("pause_tip_price", "§7" + info.price)
        for name in pause_view.TIP:
            self._vis(name, True)
        _dbg("pause detail %s slot %d" % (stem, start_index + slot))

    def _gear_down(self, idx):
        if self.game.state == "char" and not self.paused and idx < len(self.char_gear_options):
            self._clear_gear_hold()
            self.gear_hold = (idx, time.time())

    def _gear_up(self, idx):
        if self.gear_hold is not None and self.gear_hold[0] == idx:
            self._clear_gear_hold()

    def _gear_move(self, idx, args):
        x, y = args.get("TouchPosX"), args.get("TouchPosY")
        if x is None or y is None or self.gear_hold is None or self.gear_hold[0] != idx:
            return
        (left, top), (width, height) = self.pos["char_gear_hit%d" % idx]
        if not (left <= x < left + width and top <= y < top + height):
            self._clear_gear_hold()

    def _clear_gear_hold(self):
        self.gear_hold = None
        for name in L.CHAR_GEAR_TIP:
            self._vis(name, False)

    def _update_gear_hold(self):
        if self.gear_hold is None or self.vis.get("char_gear_tip"):
            return
        idx, down_at = self.gear_hold
        if time.time() - down_at >= L.CHAR_GEAR_HOLD_SECONDS:
            name, _, details = E.starting_gear_details(self.char_gear_options[idx])
            self._text("char_gear_tip_title", name)
            self._text("char_gear_tip_body", details)
            for control in L.CHAR_GEAR_TIP:
                self._vis(control, True)

    def _bind_stick(self):
        b = self.btn.get("stick_hit")
        if b is None:
            return
        try:
            b.AddTouchEventParams({"isSwallow": True})
        except Exception:
            pass
        for method, cb in (("SetButtonTouchDownCallback", self._stick_down),
                           ("SetButtonTouchMoveCallback", self._stick_move),
                           ("SetButtonTouchUpCallback", self._stick_release),
                           ("SetButtonTouchCancelCallback", self._stick_up),
                           ("SetButtonScreenExitCallback", self._stick_up)):
            try:
                getattr(b, method)(cb)
            except Exception as e:
                _dbg("stick %s fail %s" % (method, e))

    def _stick_pos(self, args):
        tx = args.get("TouchPosX")
        ty = args.get("TouchPosY")
        if tx is None or ty is None:
            return None
        return tx, ty

    def _stick_down(self, args):
        if self.stick_active or self.game.state != "wave" or (self.paused and self.stick_draft is None):
            return
        p = self._stick_pos(args)
        if p is None:
            return
        self.stick_active = True
        self.stick_touch_moved = False
        self.stick_sampled = False
        self.stick_pending = None
        self._track_stick(*p)

    def _stick_move(self, args):
        if not self.stick_active:
            return
        p = self._stick_pos(args)
        if p:
            self.stick_touch_moved = True
            self._track_stick(*p)

    def _update_mouse_stick(self):
        if not self.stick_active or self.stick_touch_moved or self.mouse_input is None:
            return
        try:
            mouse = self.mouse_input.GetMousePosition()
        except Exception:
            return
        if mouse is not None:
            self._track_stick(*mouse)

    def _stick_direction(self, tx, ty):
        x, y, percent = self.stick_layout
        cx, cy = x * self.k + self.ox, y * self.k + self.oy
        dx = tx - cx
        dy = ty - cy
        dist = math.hypot(dx, dy)
        scale = self.k * percent / 100.0
        rng = 42.0 * scale
        if dist < 6 * scale:
            return 0.0, 0.0
        s = min(1.0, dist / max(1.0, rng))
        return dx / dist * s, dy / dist * s

    def _track_stick(self, tx, ty):
        if self.stick_draft is not None:
            self.stick_draft = stick_layout.placement((tx - self.ox) / self.k,
                (ty - self.oy) / self.k, self.stick_draft[2])
            self._place_stick()
        else:
            self.stick_vec = self._stick_direction(tx, ty)
            self._draw_stick()

    def _place_stick(self):
        x, y, percent = self.stick_draft or self.stick_layout
        size = L.HUD["stick_base"][2] * percent / 100.0
        left, top = x - size / 2, y - size / 2
        self._move("stick_base", left, top, size, size)
        if self.stick_draft is None:
            # A little extra thumb travel beyond the painted circle.
            self._move("stick_hit", left - 12, top - 12, size + 24, size + 24)
        else:
            # Stationary drag surface; moving the preview cannot lose capture.
            self._move("stick_hit", 0, stick_layout.EDITOR_TOP, L.DESIGN_W,
                       L.DESIGN_H - stick_layout.EDITOR_TOP)
        self._draw_stick()

    def _draw_stick(self):
        x, y, percent = self.stick_draft or self.stick_layout
        scale = percent / 100.0
        sx, sy = self.stick_vec
        self._move("stick_knob", x + (sx * 30 - 22) * scale,
                   y + (sy * 30 - 22) * scale, 44 * scale, 44 * scale)

    def _stick_release(self, args):
        if self.stick_draft is not None:
            p = self._stick_pos(args)
            if self.stick_active and p:
                self._track_stick(*p)
            self._stick_up()
            return
        pending = None
        if self.stick_active and not self.stick_sampled:
            p = self._stick_pos(args)
            pending = self._stick_direction(*p) if p else self.stick_vec
        self._stick_up()
        self.stick_pending = pending

    def _stick_up(self, args=None):
        self.stick_active = False
        self.stick_pending = None
        self.stick_vec = (0.0, 0.0)
        self._draw_stick()

    # ------------------------------------------------------------ 模拟/计时
    def _start_timer(self):
        if self.timer is not None:
            return
        self.running = True
        try:
            self.timer = factory.CreateGame(levelId).AddRepeatedTimer(1.0 / 30.0,
                                                                     self.on_tick)
        except Exception as e:
            _dbg("timer fail %s" % e)
            self.running = False

    def _stop_timer(self):
        if self.timer is None:
            return
        try:
            factory.CreateGame(levelId).CancelTimer(self.timer)
        except Exception:
            pass
        self.timer = None

    def on_tick(self):
        if not self.running:
            return
        now = CLOCK()
        started_at = self.last_t
        dt = now - started_at
        # Some clients deliver two timer callbacks together after a late tick.
        # Carry this fraction into the next tick rather than simulating 33 ms twice.
        if 0 <= dt < 0.004:
            return
        self.last_t = now
        if dt < 0 or dt > 0.2:
            dt = 1.0 / 30.0
            started_at = now - dt
            self.motion_history.clear()
            self.next_draw = None
        try:
            self._tick(dt, started_at)
            if self.sound_player is not None and self.running:
                self.sound_player.play(self.game.sound_events, now, self.sound_volume)
            else:
                self.game.sound_events.clear()
        except Exception as e:
            import traceback
            _dbg("TICK ERR %s\n%s" % (e, traceback.format_exc()))
            self.running = False

    def _tick(self, dt, started_at):
        self.frame += 1
        if self.frame % 150 == 0 and self.game.wave:
            self._checkpoint()
        g = self.game
        system = clientApi.GetSystem(MOD, CLIENT_SYS)
        pressed = system.take_presses() if system else ()
        if g.state == "wave" and (27 in pressed or 80 in pressed):
            if self.paused and self.pause_mode == "stick_editor":
                self._finish_stick_editor(False)
            elif self.paused and self.pause_mode is not None:
                self._pause_submenu(None)
            else:
                self._toggle_pause()
            self._sync_page()
            return
        if self.paused:
            if self.pause_mode == "stick_editor":
                self._update_mouse_stick()
            if self.pause_mode == "catalog":
                delta = (39 in pressed) - (37 in pressed)
                if delta:
                    self._catalog_flip(delta)
            self._sync_page()
            if self.frame % 10 == 0:
                self._layout(force=False)
            if self.page == "pause_page":
                self._update_pause_hold()
            return
        if 81 in pressed:      # Q
            self._quit()
            return
        if g.state == "wave":
            self._keys_move(system, pressed)
            g.move_x = self.move_x
            g.move_y = self.move_y
            history = self.motion_history
            history.append((started_at, battle_art.MotionSnapshot(g)))
            cutoff = self.last_t - battle_art.DISPLAY_DELAY
            while len(history) > 1 and history[1][0] <= cutoff:
                history.popleft()
            g.step(dt)
            if g.state != "wave":
                self._stick_up()
                self._on_state_change()
        else:
            self._menu_keys(pressed)
        # Buttons can change state during input dispatch. Swap native controls
        # on the timer so a button is never destroyed inside its own callback.
        self._sync_page()
        if g.state == "lottery":
            self.machine.tick(dt)
        if self.reward_retry and g.state in ("levelup", "shop", "over") and self.frame % 90 == 0:
            self._on_state_change()
        if self.frame % 10 == 0:
            self._layout(force=False)
        if g.state == "char":
            self._update_gear_hold()
        self.msg_t = max(0.0, self.msg_t - dt)
        self.hud_t += dt
        if self.hud_t >= 0.10:
            self.hud_t = 0.0
            self._render_hud()
        if g.state == "wave" and (self.last_render_event is None or
                                  self.last_t - self.last_render_event >= 0.05):
            # A delayed render event should see the same visual timeline as this tick.
            self._draw_frame(CLOCK())

    def render_frame(self):
        if not self.running or self.page != "world_page" or self.paused or self.game.state != "wave":
            return
        now = CLOCK()
        self.last_render_event = now
        self._draw_frame(now)

    def _draw_frame(self, now):
        interval = 1.0 / self.target_fps
        due = self.next_draw
        tolerance = interval * 0.22
        if due is not None and now + tolerance < due:
            return
        if self.last_draw is not None and 0 <= now - self.last_draw < interval * 0.5:
            return
        # Stay on the same deadline grid even after a late native frame.
        if due is None:
            due = now
        periods = max(1, int((now + tolerance - due) / interval) + 1)
        self.next_draw = due + periods * interval
        frame_dt = now - self.last_draw if self.last_draw is not None else 0.0
        if self.last_draw is not None:
            self.frame_gaps.append((now, max(0.0, now - self.last_draw)))
            while self.frame_gaps and self.frame_gaps[0][0] < now - 5.0:
                self.frame_gaps.popleft()
        self.last_draw = now
        view = battle_art.timed_view(self.game, self.motion_history, self.last_t, now)
        self.display_camera = view.follow_camera(self.display_camera, frame_dt)
        self._render(view)
        if self.sample_start is None:
            self.sample_start = now
            self.sample_frames = 0
        else:
            self.sample_frames += 1
            span = now - self.sample_start
            if span >= 1.0:
                fps = self.sample_frames / span
                if self.measured_fps is None:
                    _dbg("battle draw: %.1f frames/s (target %d)" % (fps, self.target_fps))
                self.measured_fps = fps
                self.sample_start, self.sample_frames = now, 0

    def _keys_move(self, system, pressed):
        self._update_mouse_stick()
        x = y = 0.0
        if system:
            def held(primary, arrow):
                return (primary in pressed or arrow in pressed or
                        system.is_key_down(primary) or system.is_key_down(arrow))

            if held(68, 39):
                x += 1.0
            if held(65, 37):
                x -= 1.0
            if held(83, 40):
                y += 1.0
            if held(87, 38):
                y -= 1.0
        sx, sy = self.stick_pending or self.stick_vec
        self.stick_pending = None
        if self.stick_active and (sx or sy):
            self.stick_sampled = True
        x += sx
        y += sy
        self.move_x, self.move_y = x, y

    def _menu_keys(self, pressed):
        g = self.game
        if g.state == "home":
            if 27 in pressed:
                self._quit()
            elif 13 in pressed:
                self._enter_character_picker()
        elif g.state == "lottery":
            if 27 in pressed:
                self.machine.back()
        elif g.state == "catalog":
            if 27 in pressed:
                self._close_catalog()
            delta = (39 in pressed) - (37 in pressed)
            if delta:
                self._catalog_flip(delta)
        elif g.state == "levelup":
            for i, key in enumerate((49, 50, 51, 52)):
                if key in pressed:
                    self._click_upgrade(i)
                    return
        elif g.state == "shop":
            if 82 in pressed:
                self._click_reroll()
            if 32 in pressed:
                self._click_go()
        elif g.state == "char":
            if 27 in pressed:
                self._return_home()
                return
            if 37 in pressed:
                self._page(-1)
            if 39 in pressed:
                self._page(1)
            if 13 in pressed:
                self._confirm_char()
        elif g.state == "weapon":
            if 27 in pressed:
                self._menu_close()
                return
            delta = (39 in pressed) - (37 in pressed)
            if delta:
                count = len(g.start_weapon_options(self.start_picks))
                self.wep_index = (self.wep_index + 1 + delta) % (count + 1) - 1
                if self.wep_index >= 0:
                    self.wep_page = self.wep_index // L.START_WEAPON_SLOTS
                self._render_weapon_picker()
            if 13 in pressed:
                self._start_with_weapon()

    # ------------------------------------------------------------ 游戏流程
    def _checkpoint(self):
        new = self.profile.record(self.game)
        if new and not self._all_characters():
            self.run_unlocks.extend(new)
            self.game.say("§a解锁角色  " + "、".join(T.CHARS[c][0] for c in new), 3)
        if self.profile.dirty or not self.profile.loaded:
            try:
                self.profile.save(clientApi.GetSystem(MOD, CLIENT_SYS).game_config)
            except Exception as error:
                _dbg("save character progress: %s" % error)

    def _all_characters(self):
        return bool(getattr(clientApi.GetSystem(MOD, CLIENT_SYS), "all_characters", False))

    def _can_select(self, cid):
        return self._all_characters() or self.profile.unlocked(cid)

    def _reset_game(self, state="char"):
        self.display_camera = None
        self._checkpoint()
        self.run_unlocks = []
        self.hotbar_page = 0
        self.paid_tickets = [0, 0, 0]
        self.wave_award = ""
        self.reward_retry = False
        self.game = E.Game(seed=int(time.time() * 1000) & 0x7fffffff)
        self.game.state = state
        self.game.difficulty = self.difficulty
        self.sel_char = None
        self.fusion_members = []
        self.char_page = 0
        self.char_gear_page = 0
        self._clear_gear_hold()
        self.wep_page = 0
        self.wep_index = 0
        self.paused = False
        self.msg_t = 0.0
        self._stick_up()
        self._clear_world()
        self._on_state_change()
        self._start_timer()

    def _clear_world(self):
        for name in WORLD_NAMES:
            self._vis(name, False)

    def _restart(self):
        self._reset_game()

    def request_prize(self, index, receipt):
        clientApi.GetSystem(MOD, CLIENT_SYS).NotifyToServer("survivor_prize_claim",
            {"index": index, "receipt": receipt})

    def request_tickets(self, earned, order):
        clientApi.GetSystem(MOD, CLIENT_SYS).NotifyToServer("survivor_tickets",
            {"earned": earned, "order": order})

    def _award_tickets(self):
        g = self.game
        target = rewards.milestones(g.cleared_wave, g.kills, g.difficulty)
        delta = [max(0, a - b) for a, b in zip(target, self.paid_tickets)]
        if any(delta):
            ok, _ = self.machine.transact(lambda locker: locker.credit(delta))
            self.reward_retry = not ok
            if ok:
                self.paid_tickets = [a + b for a, b in zip(self.paid_tickets, delta)]
                self.wave_award = "本局获得  " + rewards.describe(delta)
                self.machine.sync()
                g.sound_events.add("crate")
            else:
                self.wave_award = "奖券存档暂不可用"

    def _enter_endless(self):
        if self.game.enter_endless():
            self._on_state_change()

    def _enter_character_picker(self):
        if self.game.state == "home":
            self.game.sound_events.add("select")
            self.game.state = "char"

    def _open_catalog(self):
        if self.game.state == "home":
            self._load_catalog(0, 0)
            self.game.state = "catalog"

    def _toggle_framerate(self):
        self.target_fps = 60 if self.target_fps == 120 else 120
        self.next_draw = self.sample_start = self.measured_fps = None
        self.sample_frames = 0
        try:
            factory.CreateConfigClient(levelId).SetConfigData(FRAME_CONFIG, {"fps": self.target_fps}, True)
        except Exception as e:
            _dbg("save frame setting: %s" % e)
        if self.page == "home_page":
            self._text("home_fps_text", self._home_fps_label())
        else:
            self._render_pause()

    def _home_fps_label(self):
        return "%s   ‹  %d 帧  ›" % (L.HOME_CAPTIONS["home_fps"], self.target_fps)

    def _close_catalog(self):
        if self.paused:
            self._pause_submenu(None)
        else:
            self.game.state = "home"

    def _load_catalog(self, category, sort):
        self.catalog_category = category
        self.catalog_sort = sort
        self.catalog_entries = catalog.ordered_ids(category, sort)
        self.catalog_page = self.catalog_slot = self.catalog_tier = 0

    def _change_catalog_category(self, category):
        if category != self.catalog_category:
            self._load_catalog(category, 0)
            self._render_catalog()

    def _sort_catalog(self):
        self._load_catalog(self.catalog_category, 1 - self.catalog_sort)
        self._render_catalog()

    def _catalog_flip(self, delta):
        page = self.catalog_page + delta
        if 0 <= page < self._catalog_pages():
            self.catalog_page = page
            self.catalog_slot = self.catalog_tier = 0
            self._render_catalog()

    def _catalog_pages(self):
        return max(1, (len(self.catalog_entries) + L.CATALOG_SLOTS - 1) // L.CATALOG_SLOTS)

    def _catalog_visible_entries(self):
        offset = self.catalog_page * L.CATALOG_SLOTS
        return self.catalog_entries[offset:offset + L.CATALOG_SLOTS]

    def _pick_catalog_slot(self, index):
        if index < len(self._catalog_visible_entries()) and index != self.catalog_slot:
            self.catalog_slot = index
            self.catalog_tier = 0
            self._render_catalog()

    def _catalog_cycle_tier(self):
        entries = self._catalog_visible_entries()
        tiers = catalog.levels(self.catalog_category, entries[self.catalog_slot]) if entries else ()
        if tiers:
            self.catalog_tier = (self.catalog_tier + 1) % len(tiers)
            self._render_catalog()

    def _return_home(self):
        self._reset_game("home")

    def _quit(self):
        self.running = False
        self._stop_timer()
        try:
            clientApi.PopScreen()
        except Exception:
            pass

    def _menu_close(self):
        if self.paused:
            self.paused = False
            self._on_state_change()
            return
        if self.game.state in ("char", "over"):
            self._return_home()
        elif self.game.state == "weapon":
            if self.start_picks:
                self.start_picks.pop()
            else:
                self.game.state = "char"
            self._on_state_change()

    def _page(self, delta):
        g = self.game
        if g.state == "char":
            n = len(self._char_list())
            pages = max(1, (n + L.CHAR_SLOTS - 1) // L.CHAR_SLOTS)
            self.char_page = (self.char_page + delta) % pages
            self.char_gear_page = 0
        elif g.state == "weapon":
            n = len(g.start_weapon_options(self.start_picks))
            pages = max(1, (n + L.START_WEAPON_SLOTS - 1) // L.START_WEAPON_SLOTS)
            self.wep_page = (self.wep_page + delta) % pages
            self.wep_index = self.wep_page * L.START_WEAPON_SLOTS
        self._on_state_change()

    def _diff(self, delta):
        self.difficulty = max(0, min(10, self.difficulty + delta))
        if self.game.state == "char":
            self.game.difficulty = self.difficulty
        self._on_state_change()

    def _char_list(self):
        return self.game.character_list()

    def _pick_char(self, idx):
        if self.game.state == "char":
            roster = self._char_list()
            pos = self.char_page * L.CHAR_SLOTS + idx
            if pos < len(roster):
                self.sel_char = roster[pos][0]
                self.game.sound_events.add("select")
                self.char_gear_page = 0
                self._on_state_change()

    def _gear_page(self, delta):
        if self.game.state == "char" and not self.paused:
            self.char_gear_page += delta
            self._render_char_gear(self.sel_char)

    def _change_fusion_member(self, delta):
        if self.game.state != "char" or self.sel_char is None:
            return
        members = self.fusion_members
        if delta == 1 and self._can_select(self.sel_char) and len(members) < E.MAX_FUSION:
            members.append(self.sel_char)
        elif delta == -1 and self.sel_char in members:
            # Remove the newest copy so an earlier main character keeps its place.
            del members[len(members) - 1 - members[::-1].index(self.sel_char)]
        self._render_char_picker()

    def _confirm_char(self):
        g = self.game
        char = T.CHARS.get(self.sel_char)
        if g.state != "char" or char is None:
            return
        members = self.fusion_members or [self.sel_char]
        if not self._can_select(self.sel_char) or not all(self._can_select(c) for c in members):
            return
        if not g.prepare_characters(members):
            return
        self.start_picks = []
        if not g.start_weapon_options():
            g.start_prepared_run()
        else:
            self.wep_page = 0
            self.wep_index = 0
            g.state = "weapon"
            g.sound_events.add("select")
        self._on_state_change()

    def _pick_start_weapon(self, slot):
        g = self.game
        if g.state != "weapon":
            return
        index = self.wep_page * L.START_WEAPON_SLOTS + slot - 1 if slot else -1
        if index >= len(g.start_weapon_options(self.start_picks)):
            return
        self.wep_index = index
        g.sound_events.add("select")
        self._render_weapon_picker()

    def _start_with_weapon(self):
        g = self.game
        if g.state != "weapon" or not all(self._can_select(c) for c in g.character_ids):
            return
        opts = g.start_weapon_options(self.start_picks)
        if opts:
            weapon = g.rng.choice(opts) if self.wep_index < 0 else opts[self.wep_index]
            self.start_picks.append(weapon)
            if not g.start_weapon_options(self.start_picks):
                g.start_prepared_run(tuple(self.start_picks))
            else:
                self.wep_index = self.wep_page = 0
        self._on_state_change()

    def _click_upgrade(self, idx):
        g = self.game
        if g.state != "levelup":
            return
        g.choose_upgrade(idx)
        self._on_state_change()

    def _click_shop(self, idx):
        g = self.game
        if g.state != "shop":
            return
        slot = g.shop[idx]
        if slot.get("sold") or slot.get("locked"):
            return
        g.sound_events.add("trade" if g.buy_shop(idx) else "reject")
        self._msg(g.notice)
        self._render_shop()

    def _click_lock(self, idx):
        g = self.game
        if g.state != "shop":
            return
        g.toggle_lock(idx)
        self._on_state_change()

    def _select_shop_weapon(self, idx):
        g = self.game
        pos = self.shop_weapon_page * shop_view.WEAPON_SLOTS + idx
        if g.state != "shop" or not 0 <= pos < len(g.weapons):
            return
        self.shop_selected_weapon = g.weapons[pos]
        if self.shop_group is not None:
            groups = shop_view.active_sets(g, self.shop_selected_weapon.wid)
            if groups:
                self.shop_group = groups[0]
        self._render_shop()

    def _merge_shop_weapon(self):
        g = self.game
        if not g.merge_equipped(self.shop_selected_weapon):
            return
        self.shop_selected_weapon = None
        self._msg(g.notice)
        self._render_shop()

    def _sell_shop_weapon(self):
        g = self.game
        if g.state != "shop" or self.shop_selected_weapon not in g.weapons or g.stat("lock_current_weapons"):
            return
        g.sell_weapon(g.weapons.index(self.shop_selected_weapon))
        g.sound_events.add("trade")
        self.shop_selected_weapon = None
        self._msg(g.notice)
        self._render_shop()

    def _click_reroll(self):
        g = self.game
        if g.state != "shop":
            return
        affordable = g.gold >= g.reroll_price()
        g.reroll()
        g.sound_events.add("trade" if affordable else "reject")
        self._msg("" if affordable else g.notice)
        self._render_shop()

    def _click_go(self):
        g = self.game
        if g.state == "shop":
            self.item_page = self.shop_weapon_page = 0
            self._msg("")
            g.leave_shop()
            self._on_state_change()

    def _toggle_pause(self):
        if self.game.state != "wave":
            return
        self.paused = not self.paused
        self.game.sound_events.add("select")
        self.pause_mode = None
        if self.paused:
            # The world pool must unmount before the menu can fit in Bedrock's control tree.
            # Preserve the last on-screen poses in design units, including attack animation.
            self.pause_scene = []
            summons = ["ground%d" % i for i, owner in enumerate(self.ground_slots)
                       if owner is not None and not isinstance(owner, E.Gold)]
            for name in (["player"] + summons + [n for n in WORLD_NAMES if n.startswith(
                    ("battle_weapon", "enemy", "bullet", "ground", "attack", "impact")) and n not in summons]):
                if not self.vis.get(name) or name not in self.pos:
                    continue
                (x, y), (w, h) = self.pos[name]
                if x + w < 0 or y + h < 0 or x > self.screen_w or y > self.screen_h:
                    continue
                rect = ((x - self.ox) / self.k, (y - self.oy) / self.k, w / self.k, h / self.k)
                texture = self.spr.get(name, art.GOLD_ICON)
                self.pause_scene.append((texture, rect, self.alpha.get(name, 1.0)))
                if len(self.pause_scene) == pause_view.SCENE_SLOTS:
                    break
            self.pause_secondary = self.pause_rarity = False
            self.pause_group = None
            self.pause_item_page = self.pause_weapon_page = 0
        self._stick_up()
        self.move_x = self.move_y = self.game.move_x = self.game.move_y = 0.0
        self.last_t = CLOCK()
        self._on_state_change()

    def _pause_submenu(self, mode):
        self.pause_mode = mode
        self._on_state_change()

    def _resize_stick(self, delta):
        x, y, percent = self.stick_draft
        self.stick_draft = stick_layout.placement(x, y, percent + delta)
        self._render_stick_editor()

    def _reset_stick_layout(self):
        self.stick_draft = stick_layout.DEFAULT
        self._render_stick_editor()

    def _finish_stick_editor(self, save):
        if save:
            x, y, percent = self.stick_draft
            data = {"x": int(round(x)), "y": int(round(y)), "size": percent}
            try:
                if factory.CreateConfigClient(levelId).SetConfigData(stick_layout.CONFIG, data, True) == False:
                    raise IOError("write failed")
            except Exception as e:
                _dbg("save joystick: %s" % e)
                self._text("stick_instruction", "保存失败，请重试")
                return
            self.stick_layout = stick_layout.load(data)
        self.stick_draft = None
        self._stick_up()
        self._place_stick()
        self._pause_submenu("settings")

    def _render_stick_editor(self):
        for name in ("stick_base", "stick_knob", "stick_hit"):
            self._vis(name, True)
        self._place_stick()
        self._text("stick_instruction", "点击或拖动，调整摇杆位置")
        self._text("stick_scale", "%d%%" % self.stick_draft[2])
        for name, caption in zip(stick_layout.BUTTONS, ("缩小", "放大", "恢复默认", "取消", "保存")):
            self._text(name + "_text", caption)

    def _pause_tab(self, secondary):
        if self.pause_group is None:
            self.pause_secondary = secondary
        else:
            self.pause_group = shop_view.cycle_set(self.game, self.pause_group, 1 if secondary else -1)
        self._render_pause()

    def _toggle_pause_sets(self):
        self.pause_group = shop_view.cycle_set(self.game) if self.pause_group is None else None
        self._render_pause()

    def _pause_sort(self):
        self.pause_rarity = not self.pause_rarity
        self.pause_item_page = 0
        self._render_pause()

    def _pause_flip(self, weapons):
        if weapons:
            pages = shop_view.page_count(self.game.weapons, pause_view.WEAPONS)
            self.pause_weapon_page = (self.pause_weapon_page + 1) % pages
        else:
            pages = shop_view.page_count(self.game.items, pause_view.ITEMS)
            self.pause_item_page = (self.pause_item_page + 1) % pages
        self._render_pause()

    def _pause_action(self, index):
        if not self.paused or self.page != "pause_page":
            return
        mode = self.pause_mode
        if mode is None:
            if index == 0:
                self._toggle_pause()
            elif index == 3:
                self._load_catalog(0, 0)
                self._pause_submenu("catalog")
            else:
                self._pause_submenu("settings" if index == 4 else index)
        elif index == 0:
            self._pause_submenu(None)
        elif mode == "settings" and index == 2:
            self._toggle_framerate()
        elif mode == "settings" and index == 4:
            self.stick_draft = self.stick_layout
            self._pause_submenu("stick_editor")
        elif mode == "settings" and index == 3:
            self.sound_volume = VOLUMES[(VOLUMES.index(self.sound_volume) + 1) % len(VOLUMES)]
            try:
                factory.CreateConfigClient(levelId).SetConfigData(SOUND_CONFIG, {"volume": self.sound_volume}, True)
            except Exception as e:
                _dbg("save volume: %s" % e)
            self.game.sound_events.add("select")
            self._render_pause()
        elif index == 1:
            if mode == "settings":
                self.damage_numbers = not self.damage_numbers
                self._render_pause()
            elif mode == 1:
                members, wid = self.game.character_ids, self.game.start_weapon
                self._reset_game()
                self.sel_char = members[0]
                self.fusion_members = list(members)
                self.game.start_run(members, wid)
            elif mode == 2:
                self.paused = False
                self.game.finish(False)
                self.game.reason = "本轮已结束"
            elif mode == 5:
                self._return_home()

    def _msg(self, text, seconds=2.0):
        self.msg = text or ""
        self.msg_t = seconds

    # ------------------------------------------------------------ 状态切换 / 菜单渲染
    def _on_state_change(self):
        if self.page != self._wanted_page():
            return
        g = self.game
        state = g.state
        for name in MENU_COMMON:
            self._vis(name, False)
        for name in UP_ROWS:
            self._vis(name, False)
        for name in SHOP:
            self._vis(name, False)
        for name in PAUSE:
            self._vis(name, False)
        for name in OVER:
            self._vis(name, False)
        if self.paused:
            self._show_static_hud(False)
            if self.pause_mode == "stick_editor":
                self._render_stick_editor()
            elif self.pause_mode == "catalog":
                self._render_catalog()
            else:
                self._render_pause()
            return
        if state != "wave":
            self._sprite("floor", art.MENU_FLOOR)
            self._move("floor", 0, 0, L.DESIGN_W, L.DESIGN_H)
        self._show_static_hud(state == "wave")
        if state == "over":
            self._award_tickets()
        if state == "lottery":
            self.machine.render()
            return
        if state == "home":
            for name in HOME_NAMES:
                self._vis(name, True)
            for name in L.HOME_BUTTONS:
                self._text(name + "_text", self._home_fps_label() if name == "home_fps" else L.HOME_CAPTIONS[name])
            return
        if state == "catalog":
            self._render_catalog()
            return
        if state == "char":
            self._render_char_picker()
        elif state == "weapon":
            self._render_weapon_picker()
        elif state == "levelup":
            self._render_levelup()
        elif state == "shop":
            self._render_shop()
        elif state == "over":
            self._render_over()
        self._render_hud()

    def _render_catalog(self):
        category = self.catalog_category
        for name in L.CATALOG:
            self._vis(name, True)
        for name in L.CATALOG_BUTTONS:
            self._vis(name + "_text", True)
        for index, tab in enumerate(L.CATALOG_TABS):
            active = index == category
            self._text(tab + "_text", ("§a" if active else "§f") + catalog.CATEGORIES[index])
            if active:
                x, y, w, h = L.CATALOG[tab]
                self._move("catalog_tab_line", x + 10, y + h - 7, w - 20, 4)
        self._text("catalog_back_text", "< 返回")
        self._text("catalog_title", "图鉴")
        self._text("catalog_sort_text", "排序  %s" % catalog.SORT_LABELS[category][self.catalog_sort])
        self._text("catalog_count", "%d 种%s" % (len(self.catalog_entries), catalog.CATEGORIES[category]))
        pages = self._catalog_pages()
        self._text("catalog_page_num", "%d / %d" % (self.catalog_page + 1, pages))
        for button, shown, caption in (
                ("catalog_prev", self.catalog_page > 0, "< 上一页"),
                ("catalog_next", self.catalog_page + 1 < pages, "下一页 >")):
            self._vis(button, shown)
            self._vis(button + "_text", shown)
            self._text(button + "_text", caption)

        entries = self._catalog_visible_entries()
        for i in range(L.CATALOG_SLOTS):
            visible = i < len(entries)
            self._vis("catalog_slot%d" % i, visible)
            self._vis("catalog_icon%d" % i, visible)
            if visible:
                self._sprite("catalog_icon%d" % i, catalog.icon(category, entries[i]))

        for name in ("catalog_focus", "catalog_detail_icon", "catalog_detail_frame"):
            self._vis(name, bool(entries))
        if not entries:
            for name in ("catalog_name", "catalog_meta", "catalog_price", "catalog_info"):
                self._text(name, "暂无条目" if name == "catalog_name" else "")
            self._vis("catalog_tier", False)
            self._vis("catalog_tier_text", False)
            return
        entry = entries[self.catalog_slot]
        self._move("catalog_focus", *L.catalog_slot_rect(self.catalog_slot))
        tiers = catalog.levels(category, entry)
        tier = tiers[self.catalog_tier] if tiers else None
        detail = catalog.detail(category, entry, tier)
        self._sprite("catalog_detail_frame", art.weapon_level_frame(tier) if category == 1
                     else "textures/survivor/char_inset")
        self._sprite("catalog_detail_icon", detail.icon)
        self._text("catalog_name", detail.name)
        self._text("catalog_meta", detail.meta)
        self._text("catalog_price", detail.price)
        self._text("catalog_info", detail.info)
        self._vis("catalog_tier", len(tiers) > 1)
        self._vis("catalog_tier_text", len(tiers) > 1)
        if len(tiers) > 1:
            self._text("catalog_tier_text", "切换等级  %d / %d" % (self.catalog_tier + 1, len(tiers)))

    def _panel_open(self, title, hint, close=True):
        for name in ("menu_dim", "menu_panel", "menu_title"):
            self._vis(name, True)
        self._text("menu_title", title)
        self._vis("menu_hint", bool(hint))
        if hint:
            self._text("menu_hint", hint)
        self._vis("menu_close", close)
        self._vis("menu_close_text", close)

    def _render_char_picker(self):
        roster = self._char_list()
        pages = max(1, (len(roster) + L.CHAR_SLOTS - 1) // L.CHAR_SLOTS)
        self.char_page = min(self.char_page, pages - 1)
        start = self.char_page * L.CHAR_SLOTS
        entries = roster[start:start + L.CHAR_SLOTS]
        selected = next((entry for entry in entries if entry[0] == self.sel_char),
                        entries[0] if entries else None)
        self.sel_char = selected[0] if selected else None

        self._vis("char_backdrop", True)
        for name in L.CHAR_PICKER:
            if name not in L.CHAR_GEAR_TIP:
                self._vis(name, True)
        for name in L.CHAR_BUTTONS:
            self._vis(name + "_text", True)
        for name in ("char_prev", "char_next"):
            self._vis(name, pages > 1)
            self._vis(name + "_text", pages > 1)
        all_open = self._all_characters()
        usable = set(c for c in E.CHARACTER_ROSTER if all_open or self.profile.unlocked(c))
        self._text("char_page_caption", "已解锁 %d/%d   %d/%d" %
                   (len(usable), len(roster), self.char_page + 1, pages))
        self._text("char_difficulty", "危险 %d" % self.difficulty)
        members = self.fusion_members
        self._text("char_roster_title", "融合 %d/%d  ·  主角 %s" %
                   (len(members), E.MAX_FUSION, T.CHARS[members[0]][0]) if members else "角色名册")
        copies = members.count(self.sel_char)
        self._text("char_fuse_text", "融合已满" if len(members) >= E.MAX_FUSION else
                   ("再加一个" if copies else "加入融合"))
        for name in ("char_remove", "char_remove_text"):
            self._vis(name, copies > 0)

        for i in range(L.CHAR_SLOTS):
            on = i < len(entries)
            tile, icon, hit = "char_tile%d" % i, "char_icon%d" % i, "char_hit%d" % i
            self._vis(icon, on)
            self._vis(hit, on)
            if on:
                cid = entries[i][0]
                skin = "char_selected" if cid in members or (not members and cid == self.sel_char) else (
                    "char_hover" if cid == self.sel_char else "char_inset")
                self._sprite(tile, "textures/survivor/" + skin)
                self._sprite(icon, art.CHARACTER_DIR + cid)
                self._color(icon, (1, 1, 1) if cid in usable else (.35, .35, .35))

        self._render_char_gear(self.sel_char)
        for name in ("char_portrait", "char_confirm", "char_confirm_text"):
            self._vis(name, selected is not None)
        if selected is None:
            self._text("char_name", "暂无角色")
            self._text("char_traits", "")
            return

        cid, name, _, _, weapons = selected
        self._sprite("char_portrait", art.CHARACTER_DETAIL_DIR + cid)
        if cid not in usable:
            metric, target, hint = progression.RULES[cid]
            lines = ["§e解锁条件", hint]
            if metric in progression.LIFETIME:
                lines.append("§7当前进度  %d / %d" % (self.profile.values.get(metric, 0), target))
            self._text("char_name", name + "  §7· 未解锁")
            self._text("char_fuse_text", "未解锁")
            self._text("char_confirm_text", "尚未解锁")
            text, scale = L.fit_character_traits(lines, *RECTS["char_traits"][2:])
            self._font("char_traits", scale)
            self._text("char_traits", text)
            return
        if cid in members:
            place = members.index(cid) + 1
            name += "  §a· 主角" if place == 1 else "  §a· 融合 %d" % place
            if copies > 1:
                name += " ×%d" % copies
        self._text("char_name", name)
        self._text("char_confirm_text", "确认融合 >" if members else
                   ("选择武器 (%d) >" % weapons if weapons else "进入战斗 >"))
        self._render_character_traits(cid, "char")

    def _render_character_traits(self, cid, prefix):
        name = prefix + "_traits"
        _, _, width, height = RECTS[name]
        text, scale = L.fit_character_traits(E.character_traits(cid, colored=True), width, height)
        self._font(name, scale)
        self._text(name, text)

    def _render_char_gear(self, cid):
        self._clear_gear_hold()
        options = E.starting_gear(cid) if cid else ()
        count = L.CHAR_GEAR_SLOTS
        pages = max(1, (len(options) + count - 1) // count)
        self.char_gear_page %= pages
        offset = self.char_gear_page * count
        self.char_gear_options = options[offset:offset + count]
        self._text("char_gear", "起始装备  %d/%d" % (self.char_gear_page + 1, pages)
                   if pages > 1 else "起始装备")
        hint_rect = (156, 232, 76, 20) if options else L.CHAR_PICKER["char_gear_hint"]
        self._move("char_gear_hint", *hint_rect)
        self._vis("char_gear_hint", pages == 1)
        self._text("char_gear_hint", "长按详情" if options else "无自带装备")
        for name in ("char_gear_prev", "char_gear_next"):
            self._vis(name, pages > 1)
            self._vis(name + "_text", pages > 1)
        for i in range(count):
            on = i < len(self.char_gear_options)
            icon = "char_gear_icon%d" % i
            self._vis(icon, on)
            self._vis("char_gear_hit%d" % i, on)
            if on:
                entry = self.char_gear_options[i]
                self._sprite(icon, art.starting_gear_texture(entry))

    def _render_weapon_picker(self):
        g = self.game
        opts = g.start_weapon_options(self.start_picks)
        if not opts:
            return
        random_selected = self.wep_index < 0
        conditional = ("start_prev", "start_next", "start_page",
                       "start_stat_labels", "start_stats", "start_weapon_extra", "start_random_hint")
        self._vis("start_backdrop", True)
        for name in L.START_PICKER:
            if name not in conditional:
                self._vis(name, True)
        self._vis("start_back_text", True)
        self._vis("start_confirm_text", True)
        self._sprite("start_portrait", art.CHARACTER_DETAIL_DIR + g.char_id)
        self._text("start_character_name", g.char_name)
        if len(g.character_ids) == 1:
            self._render_character_traits(g.char_id, "start")
        else:
            names = []
            for index, cid in enumerate(g.character_ids):
                if cid not in g.character_ids[:index]:
                    copies = g.character_ids.count(cid)
                    names.append(T.CHARS[cid][0] + (" ×%d" % copies if copies > 1 else ""))
            lines = ["§a融合成员  %d/%d" % (len(g.character_ids), E.MAX_FUSION), "主角  " + names[0]]
            lines.extend("  ·  ".join(names[i:i + 3]) for i in range(1, len(names), 3))
            _, _, width, height = RECTS["start_traits"]
            text, scale = L.fit_character_traits(lines, width, height)
            self._font("start_traits", scale)
            self._text("start_traits", text)

        gear = g.starting_gear() + [("fixed", wid, g.start_tier(wid)) for wid in self.start_picks]
        self._text("start_gear_label", "已选装备" if self.start_picks else "自带装备" if gear else "无自带装备")
        for i in range(L.CHAR_GEAR_SLOTS):
            icon = "start_gear_icon%d" % i
            on = i < len(gear)
            self._vis("start_gear_slot%d" % i, on)
            self._vis(icon, on)
            if on:
                self._sprite(icon, art.starting_gear_texture(gear[i]))

        pages = (len(opts) + L.START_WEAPON_SLOTS - 1) // L.START_WEAPON_SLOTS
        for name in ("start_prev", "start_prev_text", "start_next", "start_next_text", "start_page"):
            self._vis(name, pages > 1)
        self._text("start_page", "%d / %d" % (self.wep_page + 1, pages))
        self._text("start_inventory_title", "可选武器  ·  %d 种" % len(opts))
        offset = self.wep_page * L.START_WEAPON_SLOTS
        weapon_ids = [None] + opts[offset:offset + L.START_WEAPON_SLOTS]
        selected = 0 if random_selected else self.wep_index - offset + 1
        for i in range(L.START_WEAPON_SLOTS + 1):
            on = i < len(weapon_ids)
            for prefix, rect in START_CHOICES:
                name = prefix + str(i)
                self._vis(name, on)
                if on:
                    self._move(name, *rect(i, len(weapon_ids)))
            if not on:
                continue
            wid = weapon_ids[i]
            if wid is None:
                name, texture = "随机", art.item_texture("ender_eye")
            else:
                name, texture = T.WEAPONS[wid][0], art.weapon_texture(wid)
            self._text("start_choice_name%d" % i, name)
            self._sprite("start_choice_icon%d" % i, texture)
            self._sprite("start_choice_slot%d" % i, "textures/survivor/char_selected" if i == selected
                         else "textures/survivor/char_inset")

        if random_selected:
            name, meta, stats, extra = "随机武器", "", "", ""
            texture = art.item_texture("ender_eye")
            frame = "textures/survivor/char_inset"
        else:
            wid = opts[self.wep_index]
            level = g.start_tier(wid)
            frame = art.weapon_level_frame(level)
            name, _, meta, stats, extra = E.start_weapon_display(wid, level)
            texture = art.weapon_texture(wid)
            meta += "  ·  基础属性"
        self._sprite("start_weapon_frame", frame)
        self._sprite("start_weapon_icon", texture)
        self._text("start_weapon_name", name)
        self._text("start_weapon_meta", meta)
        self._text("start_stats", stats)
        self._text("start_weapon_extra", extra)
        self._vis("start_stat_labels", not random_selected)
        self._vis("start_stats", not random_selected)
        self._vis("start_random_hint", random_selected)
        self._vis("start_weapon_extra", bool(extra))
        label = "随机开局 >" if random_selected else "确认开局 >"
        if len(self.start_picks) + 1 < min(g.start_choice_count(), g.weapon_slots_free()):
            if random_selected or g.start_weapon_options(self.start_picks + [wid]):
                label = "选定 · 继续选第 %d 把 >" % (len(self.start_picks) + 2)
        self._text("start_confirm_text", label)

    def _render_levelup(self):
        labels, sprites, hidden = upgrade_view.content(self.game)
        if self.wave_award:
            labels["up_hint"] = self.wave_award + "   §7/   " + labels["up_hint"]
        for name in UP_ROWS:
            self._vis(name, name not in hidden)
        for name, value in labels.items():
            self._text(name, value)
        for name, texture in sprites.items():
            self._sprite(name, texture)

    def _shop_tab(self, secondary):
        if self.shop_group is None:
            self.shop_secondary = secondary
        else:
            self.shop_group = shop_view.cycle_set(self.game, self.shop_group, 1 if secondary else -1)
        self._render_shop()

    def _toggle_shop_sets(self):
        if self.shop_group is not None:
            self.shop_group = None
        else:
            wid = self.shop_selected_weapon.wid if self.shop_selected_weapon in self.game.weapons else None
            groups = shop_view.active_sets(self.game, wid)
            self.shop_group = groups[0] if groups else shop_view.cycle_set(self.game)
        self._render_shop()

    def _shop_inventory_page(self, weapons):
        if weapons:
            pages = shop_view.page_count(self.game.weapons, shop_view.WEAPON_SLOTS)
            self.shop_weapon_page = (self.shop_weapon_page + 1) % pages
            self.shop_selected_weapon = None
        else:
            pages = shop_view.page_count(self.game.items, shop_view.ITEM_SLOTS)
            self.item_page = (self.item_page + 1) % pages
        self._render_shop()

    def _render_shop(self):
        g = self.game
        self.shop_weapon_page = min(self.shop_weapon_page,
                                    shop_view.page_count(g.weapons, shop_view.WEAPON_SLOTS) - 1)
        if self.shop_group is not None:
            self.shop_group = shop_view.cycle_set(g, self.shop_group, step=0)
        labels, sprites, hidden = shop_view.content(
            g, self.shop_secondary, self.item_page, self.shop_weapon_page,
            self.msg if self.msg_t > 0 else "", self.shop_selected_weapon, self.shop_group)
        for name, rect in shop_view.stat_rects("shop", self.shop_secondary or self.shop_group is not None):
            self._move(name, *rect)
        for name in SHOP:
            self._vis(name, name not in hidden)
        for name, value in labels.items():
            self._text(name, value)
        for name, texture in sprites.items():
            self._sprite(name, texture)
        for i, offer in enumerate(g.shop):
            self._alpha("shop_ico%d" % i, 0.35 if offer.get("sold") else 1.0)

    def _render_pause(self):
        self._clear_pause_hold()
        g = self.game
        camera_x, camera_y = self.display_camera or (g.cam_x, g.cam_y)
        scale = battle_art.WORLD_SCALE
        self._sprite("floor", art.ARENA_FLOOR)
        self._move("floor", -camera_x * scale, -camera_y * scale, g.map_w * scale, g.map_h * scale)
        labels, sprites, hidden = pause_view.content(g, self.pause_secondary, self.pause_item_page,
            self.pause_weapon_page, self.pause_rarity, self.pause_mode, self.damage_numbers,
            self.target_fps, self.measured_fps, self.pause_group, self.sound_volume)
        if self.pause_mode == "settings" and self.frame_gaps:
            peak_ms = max(gap for _, gap in self.frame_gaps) * 1000
            labels["pause_message"] = "近 5 秒最长帧间隔   %.0f ms" % peak_ms
            hidden.discard("pause_message")
        for name, rect in shop_view.stat_rects("pause", self.pause_secondary or self.pause_group is not None):
            self._move(name, *rect)
        for name in PAUSE:
            self._vis(name, name not in hidden)
        for name, value in labels.items():
            self._text(name, value)
        for name, texture in sprites.items():
            self._sprite(name, texture)
        for i in range(pause_view.SCENE_SLOTS):
            name = "pause_scene%d" % i
            if i < len(self.pause_scene):
                self._world_sprite(name, self.pause_scene[i])
            else:
                self._vis(name, False)
        progress, marker = pause_view.route_rects(g)
        self._move("pause_progress", *progress)
        self._move("pause_marker", *marker)

    def _render_over(self):
        g = self.game
        for n in OVER:
            self._vis(n, True)
        for n in ("menu_dim",):
            self._vis(n, True)
        offer = g.can_enter_endless()
        self._vis("btn_endless", offer)
        self._vis("btn_endless_text", offer)
        self._text("btn_quit_text", "结束本局" if offer else "主菜单")
        self._text("over_title", "无尽挑战结束" if g.endless else g.reason)
        wave = "无尽 · 第 %d 波" % g.wave if g.endless else "第 %d/%d 波" % (g.wave, g.total_waves)
        earned = rewards.describe(self.paid_tickets) or "暂无"
        if any(self.machine.owed):
            earned += "\n背包空间不足，待补发 %d 张" % sum(self.machine.owed)
        summary = ""
        if self.run_unlocks:
            names = "、".join(T.CHARS[c][0] for c in self.run_unlocks[:2])
            summary = "\n§a解锁  " + names + (" 等 %d 位" % len(self.run_unlocks) if len(self.run_unlocks) > 2 else "")
        self._text("over_info",
                   "角色：%s\n到达%s    等级 %d    击杀 %d\n材料 %d\n本局奖券  %s" % (
                       g.char_name, wave, g.level, g.kills, g.gold,
                       self.wave_award if self.reward_retry else earned) + summary)

    # ------------------------------------------------------------ 世界渲染
    def _world_sprite(self, name, sprite):
        texture, rect, alpha = sprite
        self._move(name, *rect)
        self._sprite(name, texture)
        self._alpha(name, alpha)
        self._vis(name, True)

    def _render_sprite_pool(self, prefix, count, sprites):
        for i, sprite in enumerate(sprites[:count]):
            self._world_sprite(prefix + str(i), sprite)
        for i in range(len(sprites), count):
            self._vis(prefix + str(i), False)

    def _render_ground(self, g, view):
        visible = battle_art.ground_sprites(g, view)[:L.GROUND_SLOTS]
        sprites = dict(visible)
        retained = {owner for owner in self.ground_slots if owner in sprites}
        incoming = ((owner, sprite) for owner, sprite in visible if owner not in retained)
        for i, owner in enumerate(self.ground_slots):
            name = "ground%d" % i
            if owner in retained:
                self._world_sprite(name, sprites[owner])
            else:
                owner, sprite = next(incoming, (None, None))
                self.ground_slots[i] = owner
                if sprite is None:
                    self._vis(name, False)
                else:
                    self._world_sprite(name, sprite)

    def _render(self, view=None):
        g = self.game
        if g.state != "wave":
            return
        self.batch_visibility = True
        try:
            self._draw_battle(g, view or battle_art.BattleView(g))
        finally:
            self.batch_visibility = False
            if self.visibility_dirty:
                self.UpdateScreen(True)
                self.visibility_dirty = False

    def _draw_battle(self, g, view):
        world_scale = battle_art.WORLD_SCALE
        self._sprite("floor", art.ARENA_FLOOR)
        self._move("floor", -view.cam_x * world_scale, -view.cam_y * world_scale,
                   g.map_w * world_scale, g.map_h * world_scale)
        player, weapons, attacks, impacts = battle_art.combat_sprites(g, view)
        self._world_sprite("player", player)
        self._render_sprite_pool("battle_weapon", L.BATTLE_WEAPON_SLOTS, weapons)
        self._render_sprite_pool("attack", L.ATTACK_SLOTS, attacks)
        self._render_sprite_pool("impact", L.IMPACT_SLOTS, impacts)
        self._render_ground(g, view)

        # Choose the same nearest enemies once per simulation tick. Keep their
        # native controls when distances change between ticks.
        if self.enemy_slot_frame != self.frame:
            order = g.enemies
            if len(order) > L.ENEMY_SLOTS:
                order = sorted(order, key=lambda e: (e.x - g.px) ** 2 + (e.y - g.py) ** 2)[:L.ENEMY_SLOTS]
            selected = set(order)
            retained = selected.intersection(self.enemy_slots)
            incoming = (e for e in order if e not in retained)
            for i, owner in enumerate(self.enemy_slots):
                if owner not in selected:
                    self.enemy_slots[i] = next(incoming, None)
            self.enemy_slot_frame = self.frame
        left, top = -self.ox / self.k, -self.oy / self.k
        right, bottom = L.DESIGN_W - left, L.DESIGN_H - top
        for i, e in enumerate(self.enemy_slots):
            name = "enemy%d" % i
            if e is None:
                self._vis(name, False)
                continue
            sx, sy = view.object_position(e)
            half = e.radius * 0.95
            if sx + half < left or sx - half > right or sy + half < top or sy - half > bottom:
                self._vis(name, False)
                continue
            self._move(name, sx - half, sy - half, 2 * half, 2 * half)
            self._vis(name, True)
            self._sprite(name, art.mob_texture(e.eid))
            tint = "normal"
            if e.flash > 0:
                tint = "flash"
            elif e.boss:
                tint = "boss"
            elif e.elite:
                tint = "elite"
            self._color(name, art.TINT[tint], tint)

        # 子弹
        self._render_sprite_pool("bullet", L.BULLET_SLOTS,
                                 [battle_art.projectile_sprite(g, b, view) for b in g.bullets[:L.BULLET_SLOTS]])

        # 飘字
        for i in range(L.DMG_SLOTS):
            if self.damage_numbers and i < len(g.texts):
                t = g.texts[i]
                sx, sy = view.object_position(t)
                self._move("dmg%d" % i, sx - 40, sy - 9, 80, 18)
                self._vis("dmg%d" % i, True)
                self._text("dmg%d" % i, t.color + t.text)
            else:
                self._vis("dmg%d" % i, False)

    def _next_hotbar_page(self):
        if self.game.state == "wave" and not self.paused:
            pages = shop_view.page_count(self.game.weapons, L.HOTBAR_SLOTS)
            self.hotbar_page = (self.hotbar_page + 1) % pages
            self._msg("武器栏  %d/%d" % (self.hotbar_page + 1, pages))
            self._render_hud()

    def _render_hud(self):
        g = self.game
        if g.state == "shop":
            self._text("shop_notice", "§e" + self.msg if self.msg_t > 0 else "§a" + self.wave_award)
            return
        if g.state in ("home", "lottery", "catalog", "levelup"):
            return
        h = g.hud()
        self._text("wave_text", "无尽 · 第 %d 波" % g.wave if g.endless
                   else "第 %d/%d 波" % (h["wave"], h["total"]))
        self._text("time_text", "%ds" % int(math.ceil(h["time"])))
        self._text("mat_text", "%d" % h["gold"])
        xp_label, fill_width = L.xp_display(h)
        self._text("lvl_text", xp_label)
        self._text("kill_text", "击杀 %d" % h["kills"])
        notice = ""
        if self.msg_t > 0:
            notice = self.msg
        elif getattr(g, "notice_t", 0) > 0:
            notice = g.notice
        self._text("notice", notice)
        self._vis("notice", bool(notice))
        hp_label, hp_width = L.hp_display(h)
        self._text("hp_text", hp_label)
        for name, width in (("hp_fill", hp_width), ("xp_fill", fill_width)):
            self._vis(name, width > 0)
            if width > 0:
                x, y, _, height = L.HUD[name]
                self._move(name, x, y, width, height)
        # 武器栏
        pages = shop_view.page_count(g.weapons, L.HOTBAR_SLOTS)
        self.hotbar_page = min(self.hotbar_page, pages - 1)
        self._vis("hotbar_next", g.state == "wave" and pages > 1)
        for i in range(L.HOTBAR_SLOTS):
            idx = self.hotbar_page * L.HOTBAR_SLOTS + i
            if idx < len(g.weapons):
                wobj = g.weapons[idx]
                self._sprite("weapon_slot%d" % i, art.weapon_level_frame(wobj.lvl))
                self._vis("weapon_ico%d" % i, True)
                self._sprite("weapon_ico%d" % i, art.weapon_texture(wobj.wid))
                self._text("weapon_lv%d" % i, "%d" % wobj.lvl)
                self._vis("weapon_lv%d" % i, True)
            else:
                self._sprite("weapon_slot%d" % i, "textures/survivor/slot")
                self._vis("weapon_ico%d" % i, False)
                self._vis("weapon_lv%d" % i, False)
