import { describe, expect, it } from "vitest";
import { computeAttendanceStats } from "../utils/attendanceCalc.js";
import { generateNumericOtp, hashOtp, verifyOtpMatch } from "../utils/otp.js";
import {
  DEFAULT_STAFF_PERMISSIONS,
  PERMISSIONS,
  hasPermission,
} from "../utils/permissions.js";
import { assertSameTenant, buildTenantFilter } from "../middlewares/tenant.js";

describe("OTP security utilities", () => {
  it("generates 6-digit numeric OTPs", () => {
    const code = generateNumericOtp();
    expect(code).toMatch(/^\d{6}$/);
  });

  it("hashes OTP and verifies with timing-safe comparison", () => {
    const code = "482913";
    const digest = hashOtp(code);
    expect(digest).not.toBe(code);
    expect(verifyOtpMatch(code, digest)).toBe(true);
    expect(verifyOtpMatch("000000", digest)).toBe(false);
  });
});

describe("Attendance intelligence calculator", () => {
  it("computes consecutive classes needed below target", () => {
    const s = computeAttendanceStats({ attendedClasses: 6, totalClasses: 10, targetPercentage: 75 });
    expect(s.status).toBe("below-target");
    expect(s.classesNeeded).toBe(6);
  });

  it("computes safe skippable classes above target", () => {
    const s = computeAttendanceStats({ attendedClasses: 18, totalClasses: 20, targetPercentage: 75 });
    expect(s.status).toBe("on-track");
    expect(s.classesCanMiss).toBe(4);
  });

  it("marks 100% unreachable after any absence", () => {
    const s = computeAttendanceStats({ attendedClasses: 9, totalClasses: 10, targetPercentage: 100 });
    expect(s.status).toBe("impossible");
    expect(s.classesNeeded).toBeNull();
  });
});

describe("RBAC permissions matrix", () => {
  it("grants admins all permissions and scopes staff strictly", () => {
    expect(hasPermission({ role: "admin" }, [PERMISSIONS.MANAGE_FINANCE])).toBe(true);
    expect(hasPermission({ role: "teacher" }, [PERMISSIONS.MANAGE_USERS])).toBe(false);
    const librarian = { role: "staff", permissions: DEFAULT_STAFF_PERMISSIONS.librarian };
    expect(hasPermission(librarian, [PERMISSIONS.MANAGE_LIBRARY])).toBe(true);
    expect(hasPermission(librarian, [PERMISSIONS.APPROVE_RESULTS])).toBe(false);
  });
});

describe("Multi-tenant isolation helpers", () => {
  it("scopes queries to authenticated institutionId", () => {
    const filter = buildTenantFilter({ user: { institutionId: "inst-A" } }, { role: "student" });
    expect(filter).toEqual({ institutionId: "inst-A", role: "student" });
  });

  it("blocks cross-institution record access", () => {
    let err = null;
    const allowed = assertSameTenant(
      { institutionId: "inst-B" },
      { user: { institutionId: "inst-A" } },
      (e) => { err = e; }
    );
    expect(allowed).toBe(false);
    expect(err.statusCode).toBe(403);
  });
});
