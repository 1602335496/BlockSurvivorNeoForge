# -*- coding: utf-8 -*-
"""Run the original ScreenNode controller with a recording host, then compare the port."""
from __future__ import print_function
import glob
import json
import os
import subprocess
import sys
import time
import types

sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sys.path.insert(0, glob.glob('source_reference/behavior_pack_*')[0])
layout = json.load(open('source_reference/resource_pack_metadata/ui/survivor_main.json'))
viewport = [960, 540]


class Control(object):
    def __init__(self, kind):
        self.kind = kind

    def asImage(self): return self if self.kind == 'image' else None
    def asLabel(self): return self if self.kind == 'label' else None
    def asButton(self): return self if self.kind == 'button' else None
    def SetText(self, text): self.caption = text

    def __getattr__(self, key):
        if key.startswith('Set') or key == 'AddTouchEventParams':
            return lambda *args: None
        raise AttributeError(key)


class Screen(object):
    def __init__(self, *args):
        self.nodes = {'/root': Control('panel')}
        self.mount('/root/', layout['survivor_main']['controls'][0]['root']['controls'])

    def mount(self, path, rows):
        for row in rows:
            key, definition = row.items()[0]
            name, _, base = key.partition('@')
            data = dict(layout[base.split('.')[-1]]) if base else {}
            data.update(definition)
            self.nodes[path + name] = Control(data['type'])
            self.mount(path + name + '/', data.get('controls', []))

    def GetBaseUIControl(self, path): return self.nodes.get(path)
    def UpdateScreen(self, *args): pass

    def CreateChildControl(self, template, page, *args):
        prefix = '/root/' + page + '/'
        self.mount(prefix, layout[page]['controls'])
        return prefix

    def RemoveChildControl(self, prefix):
        self.nodes = {k: v for k, v in self.nodes.items() if not k.startswith(prefix)}
        return True


class Host(object):
    all_characters = False
    def GetScreenSize(self): return viewport
    def GetConfigData(self, *args): return None
    def SetConfigData(self, *args): return True
    def AddRepeatedTimer(self, *args): return 1
    def NotifyToServer(self, *args): pass


host = Host()
host.game_config = host
api = types.ModuleType('mod.client.extraClientApi')
for name in ('mod', 'mod.client'):
    sys.modules[name] = types.ModuleType(name)
sys.modules['mod'].client = sys.modules['mod.client']
sys.modules['mod.client'].extraClientApi = api
sys.modules[api.__name__] = api
api.GetScreenNodeCls = lambda: Screen
api.GetPlatform = api.GetLocalPlayerId = api.GetLevelId = lambda: 0
api.GetEngineCompFactory = lambda: host
api.GetSystem = host.CreateGame = host.CreateConfigClient = lambda *args: host
host.CreateActorMotion = host.CreateCustomAudio = lambda *args: None
from survivor.ui import survivor_main as original


def record(ui):
    ui._sync_page()
    controls = {}
    for name, visible in ui.vis.items():
        if visible:
            controls[name] = [ui.pos.get(name), getattr(ui.ctrl[name], 'caption', None),
                              ui.spr.get(name), ui.font.get(name)]
    return [ui.page, controls]


def scenario(width, height):
    viewport[:] = [width, height]
    ui = original.survivor_main('survivor', 'survivor_main', {})
    ui.Create()
    states = [record(ui)]
    # Invoke the original callbacks. Page swaps run on the next timer tick.
    for fn, args in [(ui._open_catalog, ()), (ui._close_catalog, ()), (ui.machine.open, ()),
                     (ui.machine.back, ()), (ui._enter_character_picker, ()), (ui._pick_char, (0,)),
                     (ui._confirm_char, ()), (ui._pick_start_weapon, (0,)), (ui._start_with_weapon, ()),
                     (ui._toggle_pause, ()), (ui._toggle_pause, ())]:
        fn(*args)
        states.append(record(ui))
    ui.game.gain_xp(15)
    ui.game.end_wave()
    states.append(record(ui))
    while ui.game.state == 'levelup':
        ui._click_upgrade(0)
        states.append(record(ui))
    ui.game.finish(False)
    states.append(record(ui))
    return dict(viewport=list(viewport), states=states)


if __name__ == '__main__':
    original.CLOCK = time.time = lambda: 1000.
    path = os.path.join('build', 'ui-fixtures.json')
    if not os.path.isdir('build'): os.makedirs('build')
    with open(path, 'w') as out:
        sizes = [(960, 540), (1152, 540), (960, 720), (512, 274), (570, 320)]
        json.dump([scenario(*size) for size in sizes], out)
    subprocess.check_call(['node', 'tools/verify_ui.js', path])
