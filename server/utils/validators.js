import { z } from "zod";
import { STAFF_TYPES } from "./permissions.js";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password cannot exceed 64 characters");

export const studentRegisterSchema = z.object({
  institutionCode: z.string().trim().min(2),
  studentId: z.string().trim().min(2),
  name: z.string().trim().min(3).max(60),
  email: z.string().trim().email(),
  phone: z.union([z.string().trim().min(7), z.number()]),
  password: passwordSchema,
});

export const facultyRegisterSchema = z.object({
  institutionCode: z.string().trim().min(2),
  facultyId: z.string().trim().min(2),
  name: z.string().trim().min(3).max(60),
  email: z.string().trim().email(),
  phone: z.union([z.string().trim().min(7), z.number()]),
  password: passwordSchema,
});

export const adminRegisterSchema = z.object({
  institutionCode: z.string().trim().min(2),
  adminId: z.string().trim().min(2),
  inviteSecret: z.string().trim().min(6),
  name: z.string().trim().min(3).max(60),
  email: z.string().trim().email(),
  phone: z.union([z.string().trim().min(7), z.number()]),
  password: passwordSchema,
});

export const parentRequestOtpSchema = z.object({
  institutionCode: z.string().trim().min(2),
  admissionNumber: z.string().trim().min(2),
  contact: z.string().trim().min(5),
});

export const parentRegisterSchema = z.object({
  institutionCode: z.string().trim().min(2),
  admissionNumber: z.string().trim().min(2),
  contact: z.string().trim().min(5),
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
  name: z.string().trim().min(3).max(60),
  email: z.string().trim().email(),
  phone: z.union([z.string().trim().min(7), z.number()]),
  password: passwordSchema,
  relationship: z.string().trim().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
  newPassword: passwordSchema,
});

export const staffCreateSchema = z.object({
  name: z.string().trim().min(3).max(60),
  email: z.string().trim().email(),
  phone: z.union([z.string().trim().min(7), z.number()]),
  password: passwordSchema,
  staffType: z.enum(STAFF_TYPES),
  permissions: z.array(z.string()).optional(),
});

export const rosterCreateSchema = z.object({
  recordType: z.enum(["student", "faculty", "admin"]),
  externalId: z.string().trim().min(2).max(40),
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(20).optional(),
  classLevel: z.string().trim().max(40).optional(),
  section: z.string().trim().max(20).optional(),
  department: z.string().trim().max(60).optional(),
  semester: z.string().trim().max(20).optional(),
});

export const noticeCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(3).max(2000),
  category: z.string().trim().max(40).optional(),
  priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
  targetRoles: z.array(z.string()).optional(),
  eventDate: z.string().optional(),
  expiresAt: z.string().optional(),
});
