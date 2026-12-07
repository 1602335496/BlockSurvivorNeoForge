# -*- coding: utf-8 -*-
"""Settle tickets, draw receipts and prize entitlements for one player."""
import copy

from survivor.core import rewards


KEY = "survivor_ticket_inventory_v1"


class TicketInventory(object):
    def __init__(self, extra, inventory, position, player, rng):
        self.extra = extra
        self.inventory = inventory
        self.position = position
        self.player = player
        self.rng = rng

    def slots(self):
        slots = self.inventory.GetPlayerAllItems(self.position, False)
        if not slots or len(slots) < 36:
            raise IOError("inventory not ready")
        return [(item.get("newItemName"), item["count"]) if item and item.get("count")
                and item.get("newItemName") != "minecraft:air" else (None, 0)
                for item in slots[:36]]

    def save(self, state):
        if not self.extra.SetExtraData(KEY, state):
            raise IOError("ticket receipt write failed")

    def recover(self, state):
        # The player may have sorted the bag between a write and its retry.
        # Rebuild only the outstanding ticket delta. Never overwrite an occupied
        # slot with another item. Older receipts retain their original slot plan.
        if "totals" not in state:
            self.apply(state)
            return
        slots = self.slots()
        changes = []
        for item, before, after in state["totals"]:
            count = sum(n for name, n in slots if name == item)
            if not min(before, after) <= count <= max(before, after):
                # Independent additions/removals make total-based recovery ambiguous.
                self.apply(state)
                return
            delta = after - count
            occupied = [i for i, pair in enumerate(slots) if pair[0] == item]
            empty = [i for i, pair in enumerate(slots) if not pair[1]]
            for i in occupied + (empty if delta > 0 else []):
                if not delta:
                    break
                n = slots[i][1]
                step = min(delta, 64 - n) if delta > 0 else max(delta, -n)
                if step:
                    changes.append([i, item, n, n + step])
                    slots[i] = (item if n + step else None, n + step)
                    delta -= step
            if delta:
                raise IOError("space needed for pending tickets")
        state["changes"] = changes
        self.save(state)
        self.apply(state)

    def apply(self, state):
        # Replay absolute slot counts if either the inventory write or its reply was interrupted.
        slots = self.slots()
        for slot, item, before, after in state.get("changes", []):
            current = slots[slot]
            if current == ((item if after else None), after):
                continue
            if current != ((item if before else None), before):
                raise IOError("ticket slot changed during recovery")
            if before:
                ok = self.inventory.SetInvItemNum(slot, after)
            else:
                ok = self.inventory.SpawnItemToPlayerInv(
                    {"newItemName": item, "count": after, "newAuxValue": 0}, self.player, slot)
            if not ok:
                raise IOError("ticket inventory write failed")
        if "changes" in state:
            del state["changes"]
            state.pop("totals", None)
            self.save(state)

    def commit(self, state, changes, slots):
        if changes:
            state["changes"] = changes
            state["totals"] = []
            for item in rewards.TICKET_IDS:
                delta = sum(b - a for _, name, a, b in changes if name == item)
                if delta:
                    before = sum(n for name, n in slots if name == item)
                    state["totals"].append([item, before, before + delta])
        self.save(state)
        if changes:
            self.apply(state)

    def exchange(self, earned, order):
        state = copy.deepcopy(self.extra.GetExtraData(KEY) or
                              {"issued": [0, 0, 0], "receipt": 0, "picks": []})
        if "changes" in state:
            self.recover(state)
        slots = self.slots()
        changes = []
        initial_slots = list(slots)
        for tier, item in enumerate(rewards.TICKET_IDS):
            owed = earned[tier] - state["issued"][tier]
            occupied = [i for i, (name, n) in enumerate(slots) if name == item and n < 64]
            empty = [i for i, (_, n) in enumerate(slots) if not n]
            for i in occupied + empty:
                if owed <= 0:
                    break
                before = slots[i][1]
                amount = min(owed, 64 - before)
                slots[i] = (item, before + amount)
                changes.append([i, item, before, before + amount])
                state["issued"][tier] += amount
                owed -= amount
        if changes:
            self.commit(state, changes, initial_slots)
        counts = [sum(n for name, n in slots if name == item) for item in rewards.TICKET_IDS]
        if order and order[0] == state["receipt"] + 1:
            number, tier, cost = order
            changes = []
            picks = []
            if counts[tier] >= cost:
                item = rewards.TICKET_IDS[tier]
                picks = rewards.roll(tier, cost, self.rng)
                won = state.setdefault("won", [0] * len(rewards.PRIZES))
                for index in picks:
                    won[index] += 1
                counts[tier] -= cost
                for i, (name, n) in enumerate(slots):
                    if name == item and cost:
                        used = min(cost, n)
                        changes.append([i, item, n, n - used])
                        cost -= used
            state.update(receipt=number, picks=picks)
            self.commit(state, changes, slots)
        return {"counts": counts, "owed": [max(0, a - b) for a, b in zip(earned, state["issued"])],
                "receipt": state["receipt"], "picks": state["picks"]}
