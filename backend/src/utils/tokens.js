export function generateToken() {
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const number = String(Math.floor(Math.random() * 99) + 1).padStart(2, "0");
  return `${letter}${number}`;
}

export function makeShopId(shopName) {
  const base = shopName.replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase() || "SHOP";
  return `CP-${base}-${Math.floor(100 + Math.random() * 900)}`;
}
