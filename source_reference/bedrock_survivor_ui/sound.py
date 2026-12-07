# -*- coding: utf-8 -*-
"""Short, player-local Bedrock sounds for the 2D game."""
import random

# Cue, Bedrock sound event, mixer group, volume, pitch. Earlier cues take
# precedence when a burst of events arrives during the same simulation tick.
CUES = (
    ("victory", "random.levelup", "result", .75, 1.22),
    ("defeat", "game.player.die", "result", .65, .86),
    ("hurt", "game.player.hurt", "player", .60, 1.00),
    ("shield", "item.shield.block", "player", .46, 1.12),
    ("level", "random.levelup", "level", .53, 1.25),
    ("wave", "note.bell", "wave", .55, .88),
    ("clear", "note.chime", "wave", .52, 1.19),
    ("combine", "random.anvil_use", "menu", .31, 1.32),
    ("upgrade", "note.pling", "menu", .48, 1.38),
    ("trade", "random.orb", "menu", .38, .90),
    ("reject", "note.bass", "menu", .37, .65),
    ("select", "random.click", "menu", .29, 1.12),
    ("crate", "ui.cartography_table.take_result", "loot", .47, .94),
    ("apple", "random.eat", "loot", .40, 1.28),
    ("blast", "random.explode", "impact", .30, 1.42),
    ("tree", "dig.wood", "impact", .48, .84),
    ("critical", "game.player.attack.critical", "impact", .47, 1.18),
    ("material", "random.pop", "loot", .31, 1.55),
    ("jab", "game.player.attack.nodamage", "weapon", .43, .90),
    ("sweep", "mob.irongolem.throw", "weapon", .30, 1.55),
    ("thrust", "item.trident.throw", "weapon", .35, 1.56),
    ("slam", "tile.piston.out", "weapon", .39, .73),
    ("amber", "firework.blast", "weapon", .33, 1.70),
    ("scatter", "firework.large_blast", "weapon", .37, 1.25),
    ("rocket", "firework.launch", "weapon", .36, .92),
    ("arrow", "crossbow.shoot", "weapon", .40, 1.11),
    ("throw", "random.bow", "weapon", .32, 1.36),
    ("stone", "mob.snowgolem.shoot", "weapon", .39, .85),
    ("ember", "mob.blaze.shoot", "weapon", .30, 1.30),
    ("frost", "random.glass", "weapon", .25, 1.62),
    ("arcane", "mob.shulker.shoot", "weapon", .32, 1.60),
    ("hit", "game.player.attack.strong", "impact", .32, 1.17),
)
COOLDOWN = {"weapon": .11, "impact": .14, "loot": .15, "player": .20,
            "menu": .08, "result": .25, "wave": .30, "level": .4}


class SoundPlayer(object):
    def __init__(self, component, player, log):
        self.component = component
        self.player = player
        self.log = log
        self.ready = {}
        self.reported = set()
        self.random = random.Random()

    def play(self, events, now, volume):
        if not events:
            return
        if self.component and volume:
            played = 0
            for cue, sound, group, gain, pitch in CUES:
                if cue not in events or now < self.ready.get(group, 0):
                    continue
                self.ready[group] = now + COOLDOWN[group]
                try:
                    result = self.component.PlayCustomMusic(sound, (0, 0, 0), gain * volume / 100.,
                        pitch * self.random.uniform(.96, 1.04), False, self.player)
                    if cue not in self.reported:
                        self.log("sound %s %s: %s" % (cue, sound, result))
                        self.reported.add(cue)
                except Exception as e:
                    if cue not in self.reported:
                        self.log("sound %s failed: %s" % (cue, e))
                        self.reported.add(cue)
                played += 1
                if played == 3 or group == "result":
                    break
        events.clear()
