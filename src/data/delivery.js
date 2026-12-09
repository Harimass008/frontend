/* =====================================================
   DELIVERY ADDRESSES
   Shared, persisted demo store for the member delivery
   details. Swap load/save for real API calls when the
   backend endpoints are ready.
===================================================== */

const STORAGE_KEY = "lemora:delivery-addresses";

export const DEFAULT_ADDRESSES = [
  {
    id: "addr-home",
    label: "Home",
    name: "Demo Member",
    phone: "+91 98765 43210",
    line1: "12, Green Garden Street",
    line2: "Anna Nagar",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600040",
    isDefault: true,
  },
];

export function loadAddresses() {
  if (typeof window === "undefined") return DEFAULT_ADDRESSES;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ADDRESSES;

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ADDRESSES;

    return parsed;
  } catch {
    return DEFAULT_ADDRESSES;
  }
}

export function saveAddresses(list) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* Storage may be blocked - the page still works in memory. */
  }
}

export function emptyAddress(name, phone) {
  return {
    id: null,
    label: "Home",
    name,
    phone,
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  };
}

export function formatAddress(address) {
  if (!address) return "No delivery address added.";

  return [
    address.line1,
    address.line2,
    `${address.city}, ${address.state} - ${address.pincode}`,
  ]
    .filter(Boolean)
    .join(", ");
}
