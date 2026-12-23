"use client";
// ------------- Import react -------------
import { useCallback, useEffect, useMemo, useState } from "react";
//------------- Import types -------------
import type { Session } from "@supabase/supabase-js";
import type {
  AuthContextValue,
  AuthProviderProps,
  AuthState,
  MembershipState,
} from "../types/authType";
import type { CompanyMembership } from "../types/companyType";
// ------------- Import api -------------
import { signOut, subscribeToAuthChanges } from "../api/authApi";
import { getCurrentMembership } from "../api/companyApi";
//------------- Import context -------------
import { AuthContext } from "./AuthContext";

export const AuthProvider = ({ children }: AuthProviderProps) => {
  // ------------- State -------------
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [membershipState, setMembershipState] =
    useState<MembershipState | null>(null);

  const userId = session === undefined ? undefined : (session?.user.id ?? null);

  // ------------- Listen auth changes -------------
  useEffect(() => {
    return subscribeToAuthChanges((newSession) => {
      setSession(newSession);

      if (!newSession) {
        setMembershipState(null);
      }
    });
  }, []);

  // ------------- Load company membership -------------
  useEffect(() => {
    if (!userId) {
      return;
    }

    let ignore = false;

    const loadMembership = async () => {
      try {
        const companyMembership = await getCurrentMembership(userId);

        if (ignore) return;

        setMembershipState({
          status: "success",
          userId,
          data: companyMembership,
        });
      } catch (error) {
        if (ignore) return;

        console.error(error);

        setMembershipState({
          status: "error",
          userId,
          error: "Não foi possível carregar os dados da empresa.",
        });
      }
    };

    loadMembership();

    return () => {
      ignore = true;
    };
  }, [userId]);

  // ------------- Set company membership -------------
  const setCompanyMembership = useCallback(
    (companyMembership: CompanyMembership) => {
      if (!userId) return;

      setMembershipState({
        status: "success",
        userId,
        data: companyMembership,
      });
    },
    [userId],
  );
  // ------------- Auth state -------------
  const authState = useMemo<AuthState>(() => {
    if (session === undefined) return { status: "loading" };
    if (session === null) return { status: "unauthenticated" };

    if (!membershipState || membershipState.userId !== session.user.id) {
      return { status: "loading" };
    }

    if (membershipState.status === "error") {
      return { status: "error", session, error: membershipState.error };
    }

    if (!membershipState.data) return { status: "no-company", session };

    return {
      status: "authenticated",
      session,
      companyMembership: membershipState.data,
    };
  }, [session, membershipState]);

  // ------------- Context value -------------
  const value = useMemo<AuthContextValue>(
    () => ({ authState, signOut, setCompanyMembership }),
    [authState, setCompanyMembership],
  );
  // ------------- Render -------------
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
