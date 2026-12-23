import type { ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import type { CompanyMembership } from "./companyType";

// ---------- Send API types ----------
export type Credentials = {
  email: string;
  password: string;
};

// ---------- Forms types ----------
export type LoginFormValues = Credentials;

export type SignUpFormValues = Credentials & {
  confirmPassword: string;
};

// ---------- Context types ----------
export type AuthState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "error"; session: Session; error: string }
  | { status: "no-company"; session: Session }
  | {
      status: "authenticated";
      session: Session;
      companyMembership: CompanyMembership;
    };

export type AuthContextValue = {
  authState: AuthState;
  signOut: () => Promise<void>;
  setCompanyMembership: (companyMembership: CompanyMembership) => void;
};

export type MembershipState =
  | { status: "success"; userId: string; data: CompanyMembership | null }
  | { status: "error"; userId: string; error: string };

// ---------- Props types ----------
export type AuthProviderProps = {
  children: ReactNode;
};

export type RouteAccess = "guest" | "no-company" | "member" | "owner";

export type ProtectedRouteProps = {
  access: RouteAccess;
  children: ReactNode;
};
