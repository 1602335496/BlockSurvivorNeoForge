# -*- coding: utf-8 -*-
"""Keep a player's world record and a write-through copy on their device."""
import random
from . import progression, rewards

KEYS = (progression.KEY, rewards.CONFIG, "survivor_best")
ACCESS = "survivor_all_characters_v1"
IDENTITY = "survivor_player_record_v2"
LEGACY_OWNER = "survivor_v1_owner"


class WorldRecord(object):
    def __init__(self, world, player_data, host):
        self.world = world
        self.scope = player_data.GetExtraData(IDENTITY)
        if not self.scope:
            self.scope = "%032x" % random.getrandbits(128)
            if not player_data.SetExtraData(IDENTITY, self.scope):
                raise IOError("player record unavailable")
        owner = world.GetExtraData(LEGACY_OWNER)
        if not owner and host:
            if not world.SetExtraData(LEGACY_OWNER, self.scope):
                raise IOError("legacy record unavailable")
            owner = self.scope
        self.legacy = owner == self.scope

    def GetExtraData(self, key):
        value = self.world.GetExtraData(self.scope + "_" + key)
        if value is None and self.legacy:
            return self.world.GetExtraData(key)
        return value

    def SetExtraData(self, key, value):
        return self.world.SetExtraData(self.scope + "_" + key, value)

    def snapshot(self):
        return {"scope": self.scope, "legacy": self.legacy, "all": bool(self.GetExtraData(ACCESS)),
                "records": dict((k, self.GetExtraData(k)) for k in KEYS)}

    def update(self, event):
        key, rev = event.get("key"), event.get("rev")
        if key not in KEYS or event.get("scope") != self.scope or type(rev) != int or rev < 1:
            return
        value = event.get("value")
        expected = int if key == "survivor_best" else dict
        if not isinstance(value, expected):
            return
        previous = self.GetExtraData(key) or {}
        if rev > previous.get("rev", 0):
            if not self.SetExtraData(key, {"rev": rev, "value": value}):
                raise IOError("player save unavailable")


class ClientRecord(object):
    def __init__(self, local, snapshot, send):
        self.local, self.send = local, send
        self.scope = snapshot["scope"]
        self.records = {}
        for key in KEYS:
            remote = snapshot["records"].get(key) or {}
            cached = local.GetConfigData(self._key(key), False) or {}
            if cached.get("rev", 0) > remote.get("rev", 0):
                self.records[key] = cached
                self._publish(key)
            elif remote:
                self.records[key] = remote
            elif snapshot["legacy"]:
                old = local.GetConfigData(key, False)
                if old is not None and self.SetConfigData(key, old, False) == False:
                    raise IOError("legacy player save unavailable")

    def _key(self, key):
        return self.scope + "_" + key

    def _publish(self, key):
        row = self.records[key]
        self.send("survivor_player_save", {"scope": self.scope, "key": key,
                  "rev": row["rev"], "value": row["value"]})

    def GetConfigData(self, key, shared):
        return self.records.get(key, {}).get("value")

    def SetConfigData(self, key, value, shared):
        row = {"rev": self.records.get(key, {}).get("rev", 0) + 1, "value": value}
        if self.local.SetConfigData(self._key(key), row, False) == False:
            return False
        self.records[key] = row
        self._publish(key)
        return True
