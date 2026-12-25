import "server-only";
// ------------- Import api -------------
import { createClient } from "../../lib/supabase/server";
import { ActionError } from "./runAction";
//------------- Import constants -------------
import { manageInviteErrorMessages } from "../../constants/inviteErrorMessages";

export type ServerSupabase = Awaited<ReturnType<typeof createClient>>;

type AccessLevel = "authenticated" | "member" | "owner";

// ------------- Check identity and role before a mutation -------------
export const requireAccess = async (
  level: AccessLevel,
): Promise<ServerSupabase> => {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;

  if (error || !userId) {
    throw new ActionError(
      "Sua sessão expirou. Entre novamente para continuar.",
    );
  }

  if (level === "authenticated") return supabase;

  const { data: membership, error: membershipError } = await supabase
    .from("company_members")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (membershipError) throw membershipError;

  if (level === "owner" && membership?.role !== "owner") {
    throw new ActionError(manageInviteErrorMessages.ZC006);
  }

  if (!membership) {
    throw new ActionError("Você não tem permissão para realizar esta ação.");
  }

  return supabase;
};
