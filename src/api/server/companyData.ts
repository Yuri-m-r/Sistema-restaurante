import "server-only";
// ------------- Import api -------------
import { ActionError } from "./runAction";
import type { ServerSupabase } from "./requireAccess";
// ------------- Import utils -------------
import { toCamelCase } from "../../utils/toCamelCase";
//------------- Import constants -------------
import { getManageInviteErrorMessage } from "../../constants/inviteErrorMessages";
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
} from "../../types/companyType";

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
export const insertCompany = async (
  supabase: ServerSupabase,
  { name, cnpj }: CreateCompanyParams,
) => {
  const { data, error } = await supabase.rpc("create_company", {
    p_name: name.trim(),
    p_cnpj: cnpj,
  });

  if (error) {
    console.error(error);
    throw new ActionError(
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
export const redeemCompanyInvite = async (
  supabase: ServerSupabase,
  { code }: AcceptInviteParams,
) => {
  const { data, error } = await supabase.rpc("accept_company_invite", {
    p_code: code.trim(),
  });

  if (error) {
    console.error(error);
    throw new ActionError(
      acceptInviteErrorMessages[error.code] ??
        "Não foi possível aceitar o convite. Tente novamente.",
    );
  }

  return parseCompanyMembership(data as CompanyMembershipRpcResult);
};

// ------------- Create company invite -------------
export const insertCompanyInvite = async (supabase: ServerSupabase) => {
  const { data, error } = await supabase.rpc("create_company_invite");

  if (error) {
    console.error(error);
    throw new ActionError(
      getManageInviteErrorMessage(
        error.code,
        "Não foi possível gerar o convite. Tente novamente.",
      ),
    );
  }

  return toCamelCase<CompanyInvite>(data as CompanyInviteRpcResult);
};

// ------------- Cancel company invite -------------
export const removeCompanyInvite = async (
  supabase: ServerSupabase,
  inviteId: string,
) => {
  const { error } = await supabase.rpc("cancel_company_invite", {
    p_invite_id: inviteId,
  });

  if (error) {
    console.error(error);
    throw new ActionError(
      getManageInviteErrorMessage(
        error.code,
        "Não foi possível cancelar o convite. Tente novamente.",
      ),
    );
  }
};
