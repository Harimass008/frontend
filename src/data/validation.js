// Shared client-side checks. The connected backend must enforce these too.
export function validPurchaseCode(value) {
  return /^(?=.{6,32}$)[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(value.trim());
}

export function validateSignupField(key, data, tab) {
  const value = data[key] ?? "";
  if (key === "name") {
    const name = value.trim();
    return name.length <= 80 && (name.match(/\p{L}/gu)?.length ?? 0) >= 2 &&
      /^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(name)
      ? "" : "Enter a name using letters, spaces, apostrophes or hyphens";
  }
  if (key === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address";
  if (key === "phone") {
    const phone = value.trim().replace(/[ ()-]/g, "");
    return /^(?:\+91)?[6-9]\d{9}$/.test(phone) && !/(\d)\1{9}$/.test(phone)
      ? "" : "Enter a valid 10-digit Indian mobile number";
  }
  if (key === "confirmPassword") return value === data.password ? "" : "Passwords do not match";
  if (tab === "login") return value ? "" : "Enter your password";
  return value.length >= 8 && value.length <= 128 && /[a-z]/.test(value) &&
    /[A-Z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9\s]/.test(value)
    ? "" : "Use 8–128 characters with uppercase, lowercase, a number and a symbol";
}
