import { z } from "zod";

export const PHONE_CONDITIONS = ["Excellent", "Good", "Fair", "Poor"] as const;
export const PHONE_STATUSES = ["in_stock", "sold"] as const;
export const ID_TYPES = [
  "Aadhaar",
  "PAN",
  "Voter ID",
  "Driving License",
  "Passport",
] as const;
export const PAYMENT_METHODS = ["Cash", "UPI", "Bank Transfer"] as const;
export const ACCESSORY_OPTIONS = [
  "charger",
  "box",
  "earphones",
  "screen guard",
  "case",
  "bill",
] as const;

const verhoeffTableD = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const verhoeffTableP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const verhoeffInv = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

function verhoeffCheck(num: string): boolean {
  let c = 0;
  const reversed = num.split("").reverse();
  for (let i = 0; i < reversed.length; i++) {
    c = verhoeffTableD[c][verhoeffTableP[i % 8][parseInt(reversed[i], 10)]];
  }
  return c === 0;
}

export function validateAadhaar(id: string): boolean {
  const digits = id.replace(/\s/g, "");
  if (!/^\d{12}$/.test(digits)) return false;
  return verhoeffCheck(digits);
}

export function validatePAN(id: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(id.trim());
}

export function validateDrivingLicense(id: string): boolean {
  const cleaned = id.trim().toUpperCase();
  return /^[A-Z]{2}[0-9]{2}[0-9]{11}$/.test(cleaned) ||
    /^[A-Z]{2}-[0-9]{2}-[0-9]{4}-[0-9]{7}$/.test(cleaned) ||
    /^[A-Z]{2}[0-9]{13}$/.test(cleaned);
}

export function validateVoterID(id: string): boolean {
  return /^[A-Z]{3}[0-9]{7}$/i.test(id.trim());
}

export function validatePassport(id: string): boolean {
  return /^[A-Z][0-9]{7}$/i.test(id.trim());
}

export function validateIdNumber(
  idType: (typeof ID_TYPES)[number],
  idNumber: string
): boolean {
  const n = idNumber.trim();
  switch (idType) {
    case "Aadhaar":
      return validateAadhaar(n);
    case "PAN":
      return validatePAN(n);
    case "Driving License":
      return validateDrivingLicense(n);
    case "Voter ID":
      return validateVoterID(n);
    case "Passport":
      return validatePassport(n);
    default:
      return n.length >= 4;
  }
}

export function validateIMEI(imei: string): boolean {
  const digits = imei.replace(/\D/g, "");
  if (digits.length !== 15) return false;
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = parseInt(digits[i], 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export const phoneSchema = z.object({
  brand: z.string().min(1).max(50),
  model: z.string().min(1).max(100),
  color: z.string().min(1).max(30),
  storage: z.string().min(1).max(20),
  ram: z.string().min(1).max(20),
  condition: z.enum(PHONE_CONDITIONS),
  imei1: z.string().min(15).max(17),
  imei2: z.string().max(17).optional(),
  purchasePrice: z.number().positive(),
  sellingPrice: z.number().nonnegative(),
  accessories: z.array(z.string()).optional(),
  notes: z.string().max(1000).optional(),
});

export const customerSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(10).max(15),
  address: z.string().min(5).max(500),
  idType: z.enum(ID_TYPES),
  idNumber: z.string().min(4).max(50),
  verifiedByStaff: z.boolean().optional(),
});

export const transactionSchema = z.object({
  type: z.enum(["purchase", "sale"]),
  amount: z.number().positive(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  upiRef: z.string().max(100).optional(),
  receiptNumber: z.string().max(100).optional(),
  staffNote: z.string().max(500).optional(),
});
