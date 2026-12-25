"use server";
// ------------- Import api -------------
import { parseId, parseInput, runAction } from "./runAction";
import { requireAccess } from "./requireAccess";
import {
  insertCompleteTechDataSheet,
  removeTechDataSheet,
  saveCompleteTechDataSheet,
} from "./techDataSheetData";
//------------- Import validation -------------
import { validationDataSheetSchema } from "../../validation/techDataSheetsSchema";
// ------------- Import types -------------
import type {
  NewTechDataSheet,
  EditedTechDataSheet,
} from "../../types/techDataSheetType";

// ------------- Create tech data sheet -------------
export const createCompleteTechDataSheet = async (input: NewTechDataSheet) =>
  runAction("Não foi possível criar a ficha técnica", async () => {
    const supabase = await requireAccess("member");
    const dataSheet = await parseInput<NewTechDataSheet>(
      validationDataSheetSchema,
      input,
    );

    return insertCompleteTechDataSheet(supabase, dataSheet);
  });

// ------------- Update tech data sheet -------------
export const updateCompleteTechDataSheet = async (input: EditedTechDataSheet) =>
  runAction("Não foi possível salvar a ficha técnica", async () => {
    const supabase = await requireAccess("member");
    const dataSheet = await parseInput<NewTechDataSheet>(
      validationDataSheetSchema,
      input,
    );
    const id = await parseId(input.id);

    return saveCompleteTechDataSheet(supabase, { ...dataSheet, id });
  });

// ------------- Delete tech data sheet -------------
export const deleteTechDataSheet = async (id: string) =>
  runAction("Erro ao excluir a ficha técnica. Tente novamente.", async () => {
    const supabase = await requireAccess("member");
    await removeTechDataSheet(supabase, await parseId(id));

    return null;
  });
