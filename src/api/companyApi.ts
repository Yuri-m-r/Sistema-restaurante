// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
//------------- Import constants -------------
import { getManageInviteErrorMessage } from "../constants/inviteErrorMessages";

// ------------- Import types -------------
import type {
  Company,
  CompanyInvite,
  CompanyInviteRpcResult,
  CompanyMember,
} from "../types/companyType";
// ------------- Get current membership -------------
export const getCurrentMembership = async (userId: string) => {
  const { data, error } = await supabase
    .from("company_members")
    .select(
      `
      *,
      company:companies(*)
    `,
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  const { company, ...membership } = data;

  if (!company) {
    throw new Error("Empresa vinculada ao usuário não encontrada.");
  }

  return {
    company: toCamelCase<Company>(company),
    membership: toCamelCase<CompanyMember>(membership),
  };
};

// ------------- List company invites -------------
export const listCompanyInvites = async () => {
  const { data, error } = await supabase.rpc("list_company_invites");

  if (error) {
    console.error(error);
    throw new Error(
      getManageInviteErrorMessage(
        error.code,
        "Não foi possível carregar os convites.",
      ),
    );
  }

  return (data as CompanyInviteRpcResult[]).map((invite) =>
    toCamelCase<CompanyInvite>(invite),
  );
};
