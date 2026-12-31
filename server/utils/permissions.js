export const STAFF_TYPES = [
  "examination_admin",
  "admission_admin",
  "finance_admin",
  "librarian",
  "placement_coordinator",
  "hostel_admin",
];

export const PERMISSIONS = {
  MANAGE_USERS: "manage_users",
  MANAGE_ROSTER: "manage_roster",
  MANAGE_INSTITUTION: "manage_institution",
  MANAGE_PARENTS: "manage_parents",
  MANAGE_EXAMS: "manage_exams",
  APPROVE_RESULTS: "approve_results",
  MANAGE_ADMISSIONS: "manage_admissions",
  MANAGE_FINANCE: "manage_finance",
  MANAGE_LIBRARY: "manage_library",
  MANAGE_PLACEMENTS: "manage_placements",
  MANAGE_HOSTEL: "manage_hostel",
  MANAGE_NOTICES: "manage_notices",
  VIEW_REPORTS: "view_reports",
};

export const DEFAULT_STAFF_PERMISSIONS = {
  examination_admin: [
    PERMISSIONS.MANAGE_EXAMS,
    PERMISSIONS.APPROVE_RESULTS,
    PERMISSIONS.MANAGE_NOTICES,
    PERMISSIONS.VIEW_REPORTS,
  ],
  admission_admin: [
    PERMISSIONS.MANAGE_ADMISSIONS,
    PERMISSIONS.MANAGE_ROSTER,
    PERMISSIONS.VIEW_REPORTS,
  ],
  finance_admin: [PERMISSIONS.MANAGE_FINANCE, PERMISSIONS.VIEW_REPORTS],
  librarian: [PERMISSIONS.MANAGE_LIBRARY],
  placement_coordinator: [
    PERMISSIONS.MANAGE_PLACEMENTS,
    PERMISSIONS.MANAGE_NOTICES,
  ],
  hostel_admin: [PERMISSIONS.MANAGE_HOSTEL, PERMISSIONS.MANAGE_NOTICES],
};

export const hasPermission = (user, required) => {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role !== "staff") return false;
  const userPerms = Array.isArray(user.permissions) ? user.permissions : [];
  return required.every((perm) => userPerms.includes(perm));
};
