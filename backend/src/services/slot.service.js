import { PickupSlot } from "../models/PickupSlot.js";

function labelFor(start, end) {
  return `${start.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })} - ${end.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
}

function pressureFor(workloadPoints, maxPoints) {
  const ratio = maxPoints ? workloadPoints / maxPoints : 0;
  if (ratio >= 1) return { color: "red", label: "full", waitMinutes: 120 };
  if (ratio >= 0.7) return { color: "red", label: "heavy", waitMinutes: 120 };
  if (ratio >= 0.4) return { color: "yellow", label: "medium", waitMinutes: 60 };
  return { color: "green", label: "low", waitMinutes: 30 };
}

export async function buildSlots(shopId, date = new Date()) {
  const slots = [];
  const base = new Date(date);
  base.setHours(0, 0, 0, 0);
  const nowPlusLead = roundUpToNextHalfHour(new Date(Date.now() + 2 * 60 * 60 * 1000));

  for (let hour = 9; hour < 17; hour += 1) {
    for (const minute of [0, 30]) {
      const start = new Date(base);
      start.setHours(hour, minute, 0, 0);
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      if (start < nowPlusLead) continue;
      const slot = await PickupSlot.findOneAndUpdate(
        { shop: shopId, start },
        { $setOnInsert: { shop: shopId, start, end, label: labelFor(start, end), maxPoints: 20 } },
        { new: true, upsert: true }
      );
      slot.disabled = slot.workloadPoints >= slot.maxPoints;
      const pressure = pressureFor(slot.workloadPoints, slot.maxPoints);
      slots.push({
        ...slot.toObject(),
        pressure,
        estimatedPickupDelayMinutes: Math.max(120, pressure.waitMinutes)
      });
    }
  }
  return slots;
}

function roundUpToNextHalfHour(date) {
  const rounded = new Date(date);
  const minutes = rounded.getMinutes();
  const nextMinutes = minutes === 0 || minutes === 30 ? minutes : minutes < 30 ? 30 : 60;
  rounded.setMinutes(nextMinutes, 0, 0);
  return rounded;
}

export async function reserveSlot(shopId, slotStart, workloadPoints) {
  const slot = await PickupSlot.findOne({ shop: shopId, start: new Date(slotStart) });
  if (!slot) throw new Error("Pickup slot is unavailable");
  if (slot.disabled || slot.workloadPoints + workloadPoints > slot.maxPoints) throw new Error("Pickup slot workload is full");
  slot.workloadPoints += workloadPoints;
  slot.disabled = slot.workloadPoints >= slot.maxPoints;
  await slot.save();
  return slot;
}

export function pressureForWorkload(workloadPoints, maxPoints = 40) {
  return pressureFor(workloadPoints, maxPoints);
}
