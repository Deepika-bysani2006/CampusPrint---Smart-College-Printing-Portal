import { Pricing } from "../models/Pricing.js";

export function workloadForPages(pages, options = {}) {
  let points = pages <= 20 ? 1 : pages <= 50 ? 2 : pages <= 100 ? 4 : Math.ceil(pages / 25);
  if (options.spiralBinding) points += 2;
  if (options.fileBinding) points += 1;
  return points;
}

export async function calculateOrderCost(files, options = {}, collegeName = "default") {
  const pricing = (await Pricing.findOne({ collegeName })) || (await Pricing.findOne({ collegeName: "default" })) || new Pricing();
  let totalPages = 0;
  let subtotal = 0;

  for (const file of files) {
    const pages = Number(file.pages || 1);
    const copies = Number(file.settings?.copies || 1);
    const side = file.settings?.side || "single";
    const color = file.settings?.color || "bw";
    const slides = Number(file.settings?.slidesPerPage || 1);
    const printablePages = Math.ceil(pages / slides);
    const effectiveSheets = side === "double" ? Math.ceil(printablePages / 2) : printablePages;
    const rate = color === "color" ? (side === "double" ? pricing.colorDouble : pricing.colorSingle) : (side === "double" ? pricing.bwDouble : pricing.bwSingle);
    totalPages += pages * copies;
    subtotal += effectiveSheets * copies * rate;
  }

  if (options.spiralBinding) subtotal += pricing.spiralBinding;
  if (options.fileBinding) subtotal += pricing.fileBinding;
  if (options.stapling) subtotal += pricing.stapling;

  return {
    totalPages,
    workloadPoints: workloadForPages(totalPages, options),
    totalAmount: Math.round(subtotal)
  };
}
