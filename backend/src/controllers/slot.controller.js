import { buildSlots } from "../services/slot.service.js";

export async function listSlots(req, res) {
  const slots = await buildSlots(req.params.shopId, parseLocalDate(req.query.date));
  res.json({ slots });
}

function parseLocalDate(value) {
  if (!value) return new Date();
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return new Date();
  return new Date(year, month - 1, day);
}
