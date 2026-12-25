"use server";
// ------------- Import api -------------
import { parseId, parseInput, runAction } from "./runAction";
import { requireAccess } from "./requireAccess";
import { insertProduct, removeProduct, saveProduct } from "./productData";
//------------- Import validation -------------
import { validationProductSchema } from "../../validation/productsSchema";
// ------------- Import types -------------
import type { NewProduct, EditedProduct } from "../../types/productType";

// ------------- Create product -------------
export const createProduct = async (input: NewProduct) =>
  runAction("Erro ao cadastrar produto", async () => {
    const supabase = await requireAccess("member");
    const product = await parseInput<NewProduct>(
      validationProductSchema,
      input,
    );

    return insertProduct(supabase, product);
  });

// ------------- Update product -------------
export const updateProduct = async (input: EditedProduct) =>
  runAction("Erro ao atualizar produto", async () => {
    const supabase = await requireAccess("member");
    const product = await parseInput<NewProduct>(
      validationProductSchema,
      input,
    );
    const id = await parseId(input.id);

    return saveProduct(supabase, { ...product, id });
  });

// ------------- Delete product -------------
export const deleteProduct = async (id: string) =>
  runAction("Erro ao excluir produto", async () => {
    const supabase = await requireAccess("member");
    await removeProduct(supabase, await parseId(id));

    return null;
  });
