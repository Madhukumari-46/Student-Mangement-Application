import { create } from "zustand";

export const getDashboardPath = (role) => {
  switch (role) {
    case "student":
      return "/student";
    case "parent":
      return "/parent";
    case "teacher":
      return "/faculty";
    case "admin":
    case "staff":
      return "/admin";
    default:
      return "/login";
  }
};

export const useAuthStore = create((set) => ({
  user: null,
  institution: null,
  isAuthenticated: false,
  authChecked: false,
  setSession: (user, institution = null) =>
    set({
      user,
      institution,
      isAuthenticated: Boolean(user),
      authChecked: true,
    }),
  setInstitution: (institution) => set({ institution }),
  clearSession: () =>
    set({
      user: null,
      institution: null,
      isAuthenticated: false,
      authChecked: true,
    }),
}));
