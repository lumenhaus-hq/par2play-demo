export type Channel = "email" | "phone";

export function validateContact(channel: Channel, value: string): string | null {
  const trimmed = value.trim();
  if (channel === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "Enter a valid email.";
    return null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "Enter a phone number.";
  return null;
}

export function validateCode(value: string): string | null {
  if (!/^\d{6}$/.test(value.trim())) return "Enter the 6-digit code.";
  return null;
}
