import type { AuthState } from "../types/authType";

export const getRedirectPath = (authState: AuthState) => {
  switch (authState.status) {
    case "unauthenticated":
      return "/login";
    case "no-company":
      return "/first-access";
    case "authenticated":
      return authState.companyMembership.membership.role === "owner"
        ? "/ownerPage"
        : "/home";
    case "loading":
    case "error":
      return null;
  }
};
