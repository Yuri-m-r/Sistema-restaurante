"use client";
// ------------- Import router -------------
import { redirect } from "next/navigation";
//------------- Import types -------------
import type {
  AuthState,
  ProtectedRouteProps,
  RouteAccess,
} from "../types/authType";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";
import { useSignOut } from "../hooks/useSignOut";
//------------- Import utils -------------
import { getRedirectPath } from "../utils/getRedirectPath";

// ------------- Check access -------------
const hasAccess = (authState: AuthState, access: RouteAccess) => {
  switch (access) {
    case "guest":
      return authState.status === "unauthenticated";
    case "no-company":
      return authState.status === "no-company";
    case "member":
      return authState.status === "authenticated";
    case "owner":
      return (
        authState.status === "authenticated" &&
        authState.companyMembership.membership.role === "owner"
      );
  }
};

export const ProtectedRoute = ({ access, children }: ProtectedRouteProps) => {
  // ------------- State -------------
  const { authState } = useAuth();
  const { handleSignOut, signOutError, isSigningOut } = useSignOut();

  // ------------- Render -------------

  // -------------- Loading --------------

  if (authState.status === "loading") {
    return (
      <section className="home">
        <p role="status" className="status-text">
          Carregando...
        </p>
      </section>
    );
  }

  // -------------- Error --------------

  if (authState.status === "error") {
    return (
      <section className="home">
        <div className="home__card">
          <p role="alert" className="alert alert--error">
            {authState.error}
          </p>

          {signOutError && (
            <p role="alert" className="alert alert--error">
              {signOutError}
            </p>
          )}

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? "Saindo..." : "Sair"}
            </button>{" "}
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.reload()}
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </section>
    );
  }

  // -------------- Access allowed --------------

  if (hasAccess(authState, access)) return children;

  // -------------- Redirect --------------

  // redirect() replaces the history entry (same as <Navigate replace />)
  redirect(getRedirectPath(authState) ?? "/login");
};
