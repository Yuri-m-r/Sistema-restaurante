"use server";
// ------------- Import api -------------
import { parseId, parseInput, runAction } from "./runAction";
import { requireAccess } from "./requireAccess";
import {
  insertCompany,
  insertCompanyInvite,
  redeemCompanyInvite,
  removeCompanyInvite,
} from "./companyData";
//------------- Import validation -------------
import {
  validationAcceptInviteSchema,
  validationCreateCompanySchema,
} from "../../validation/companySchema";
// ------------- Import types -------------
import type {
  AcceptInviteParams,
  CreateCompanyParams,
} from "../../types/companyType";

// ------------- Create company -------------
export const createCompany = async (input: CreateCompanyParams) =>
  runAction("Não foi possível criar a empresa. Tente novamente.", async () => {
    const supabase = await requireAccess("authenticated");
    const company = await parseInput<CreateCompanyParams>(
      validationCreateCompanySchema,
      input,
    );

    return insertCompany(supabase, company);
  });

// ------------- Accept company invite -------------
export const acceptCompanyInvite = async (input: AcceptInviteParams) =>
  runAction(
    "Não foi possível aceitar o convite. Tente novamente.",
    async () => {
      const supabase = await requireAccess("authenticated");
      const invite = await parseInput<AcceptInviteParams>(
        validationAcceptInviteSchema,
        input,
      );

      return redeemCompanyInvite(supabase, invite);
    },
  );

// ------------- Create company invite -------------
export const createCompanyInvite = async () =>
  runAction("Não foi possível gerar o convite. Tente novamente.", async () => {
    const supabase = await requireAccess("owner");

    return insertCompanyInvite(supabase);
  });

// ------------- Cancel company invite -------------
export const cancelCompanyInvite = async (inviteId: string) =>
  runAction(
    "Não foi possível cancelar o convite. Tente novamente.",
    async () => {
      const supabase = await requireAccess("owner");
      await removeCompanyInvite(supabase, await parseId(inviteId));

      return null;
    },
  );
