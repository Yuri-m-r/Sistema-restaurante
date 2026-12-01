// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";

// ------------- Import types -------------
import type {
  AcceptInviteParams,
  Company,
  CompanyInvite,
  CompanyInviteRpcResult,
  CompanyMember,
  CompanyMembership,
  CompanyMembershipRpcResult,
  CreateCompanyParams,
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
// ------------- Parse company membership RPC result -------------
const parseCompanyMembership = ({
  company,
  membership,
}: CompanyMembershipRpcResult): CompanyMembership => ({
  company: toCamelCase<Company>(company),
  membership: toCamelCase<CompanyMember>(membership),
});
// ------------- Create company error messages -------------
const createCompanyErrorMessages: Record<string, string> = {
  ZC001: "Sua sessão expirou. Entre novamente para continuar.",
  ZC002: "Nome da empresa inválido.",
  ZC003: "CNPJ inválido. Verifique os dígitos e tente novamente.",
  ZC004: "Você já pertence a uma empresa.",
  ZC005: "Este CNPJ já está cadastrado.",
};

// ------------- Create company -------------
export const createCompany = async ({ name, cnpj }: CreateCompanyParams) => {
  const { data, error } = await supabase.rpc("create_company", {
    p_name: name.trim(),
    p_cnpj: cnpj,
  });

  if (error) {
    console.error(error);
    throw new Error(
      createCompanyErrorMessages[error.code] ??
        "Não foi possível criar a empresa. Tente novamente.",
    );
  }

  return parseCompanyMembership(data as CompanyMembershipRpcResult);
};

// ------------- Accept invite error messages -------------
const acceptInviteErrorMessages: Record<string, string> = {
  ZC001: "Sua sessão expirou. Entre novamente para continuar.",
  ZC004: "Você já pertence a uma empresa.",
  ZC007: "Código de convite não encontrado.",
  ZC008: "Este convite já foi utilizado.",
  ZC009: "Este convite expirou. Peça um novo código ao proprietário.",
};

// ------------- Accept company invite -------------
export const acceptCompanyInvite = async ({ code }: AcceptInviteParams) => {
  const { data, error } = await supabase.rpc("accept_company_invite", {
    p_code: code.trim(),
  });

  if (error) {
    console.error(error);
    throw new Error(
      acceptInviteErrorMessages[error.code] ??
        "Não foi possível aceitar o convite. Tente novamente.",
    );
  }

  return parseCompanyMembership(data as CompanyMembershipRpcResult);
};

// ------------- Manage invites error messages -------------
const manageInviteErrorMessages: Record<string, string> = {
  ZC001: "Sua sessão expirou. Entre novamente para continuar.",
  ZC006: "Apenas o proprietário pode gerenciar convites.",
  ZC007: "Convite não encontrado ou já utilizado.",
};

const getManageInviteErrorMessage = (code: string, fallback: string) =>
  manageInviteErrorMessages[code] ?? fallback;

// ------------- Create company invite -------------
export const createCompanyInvite = async () => {
  const { data, error } = await supabase.rpc("create_company_invite");

  if (error) {
    console.error(error);
    throw new Error(
      getManageInviteErrorMessage(
        error.code,
        "Não foi possível gerar o convite. Tente novamente.",
      ),
    );
  }

  return toCamelCase<CompanyInvite>(data as CompanyInviteRpcResult);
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

// ------------- Cancel company invite -------------
export const cancelCompanyInvite = async (inviteId: string) => {
  const { error } = await supabase.rpc("cancel_company_invite", {
    p_invite_id: inviteId,
  });

  if (error) {
    console.error(error);
    throw new Error(
      getManageInviteErrorMessage(
        error.code,
        "Não foi possível cancelar o convite. Tente novamente.",
      ),
    );
  }
};
