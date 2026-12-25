"use server";
// ------------- Import api -------------
import { parseId, parseInput, runAction } from "./runAction";
import { requireAccess } from "./requireAccess";
import { insertCompleteMenu, removeMenu, saveCompleteMenu } from "./menuData";
//------------- Import validation -------------
import { validationMenuPayloadSchema } from "../../validation/menusSchema";
// ------------- Import types -------------
import type { EditedMenu, NewMenu } from "../../types/menuType";

// ------------- Create menu -------------
export const createCompleteMenu = async (input: NewMenu) =>
  runAction("Não foi possível criar o cardápio", async () => {
    const supabase = await requireAccess("member");
    const menu = await parseInput<NewMenu>(validationMenuPayloadSchema, input);

    return insertCompleteMenu(supabase, menu);
  });

// ------------- Update menu -------------
export const updateCompleteMenu = async (input: EditedMenu) =>
  runAction("Não foi possível salvar o cardápio", async () => {
    const supabase = await requireAccess("member");
    const menu = await parseInput<NewMenu>(validationMenuPayloadSchema, input);
    const id = await parseId(input.id);

    return saveCompleteMenu(supabase, { ...menu, id });
  });

// ------------- Delete menu -------------
export const deleteMenu = async (id: string) =>
  runAction("Erro ao excluir o cardápio", async () => {
    const supabase = await requireAccess("member");
    await removeMenu(supabase, await parseId(id));

    return null;
  });
