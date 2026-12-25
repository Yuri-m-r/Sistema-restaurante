import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createCompleteMenu,
  deleteMenu,
  updateCompleteMenu,
} from "../menuActions";
import {
  db,
  fail,
  ok,
  OTHER_ID,
  RECORD_ID,
  resetDb,
  writeCalls,
} from "./fakeSupabase";
import type { NewMenu } from "../../../types/menuType";

vi.mock("server-only", () => ({}));
vi.mock("../../../lib/supabase/server", () => import("./fakeSupabase"));

const menu: NewMenu = {
  name: "Almoço",
  weekDay: "SEGUNDA",
  menuItems: [{ techDataSheetId: OTHER_ID, portionsPredicted: 3 }],
};

const rpcResult = ok({
  menu: { id: RECORD_ID, week_day: "SEGUNDA" },
  items: [],
});

const actions = [
  { name: "createCompleteMenu", run: () => createCompleteMenu(menu) },
  {
    name: "updateCompleteMenu",
    run: () => updateCompleteMenu({ ...menu, id: RECORD_ID }),
  },
  { name: "deleteMenu", run: () => deleteMenu(RECORD_ID) },
];

beforeEach(() => {
  resetDb();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe.each(actions)("$name: acesso", ({ run }) => {
  it("recusa chamada sem sessão", async () => {
    db.userId = null;

    expect((await run()).ok).toBe(false);
    expect(writeCalls()).toHaveLength(0);
  });

  it("recusa usuário sem vínculo com empresa", async () => {
    db.role = null;

    expect((await run()).ok).toBe(false);
    expect(writeCalls()).toHaveLength(0);
  });
});

describe("createCompleteMenu", () => {
  it("chama a RPC com os itens e retorna em camelCase", async () => {
    db.results.create_complete_menu = rpcResult;

    const result = await createCompleteMenu(menu);

    expect(writeCalls()[0].args[0]).toEqual({
      p_name: "Almoço",
      p_week_day: "SEGUNDA",
      p_items: [{ tech_data_sheet_id: OTHER_ID, portions_predicted: 3 }],
    });
    expect(result).toEqual({
      ok: true,
      data: { id: RECORD_ID, weekDay: "SEGUNDA" },
    });
  });

  it.each([
    [{ menuItems: [] }, "Adicione ao menos um preparo"],
    [{ menuItems: undefined }, "Adicione ao menos um preparo"],
    [{ weekDay: "FERIADO" }, "Selecione um dia válido"],
  ])("recusa entrada inválida %o", async (change, error) => {
    const result = await createCompleteMenu({ ...menu, ...change } as NewMenu);

    expect(result).toEqual({ ok: false, error });
    expect(writeCalls()).toHaveLength(0);
  });

  it("informa nome repetido", async () => {
    db.results.create_complete_menu = fail("23505");

    expect(await createCompleteMenu(menu)).toEqual({
      ok: false,
      error: "Não é possível criar um cardápio com o mesmo nome.",
    });
  });
});

describe("updateCompleteMenu", () => {
  it("envia o id para a RPC", async () => {
    db.results.update_complete_menu = rpcResult;

    expect((await updateCompleteMenu({ ...menu, id: RECORD_ID })).ok).toBe(
      true,
    );
    expect(writeCalls()[0].args[0]).toMatchObject({ p_menu_id: RECORD_ID });
  });

  it("não expõe erro desconhecido do banco", async () => {
    db.results.update_complete_menu = fail("P0001");

    expect(await updateCompleteMenu({ ...menu, id: RECORD_ID })).toEqual({
      ok: false,
      error: "Não foi possível salvar o cardápio",
    });
  });
});

describe("deleteMenu", () => {
  it("exclui pelo id", async () => {
    db.results.menus = ok({ id: RECORD_ID });

    expect(await deleteMenu(RECORD_ID)).toEqual({ ok: true, data: null });
  });

  it("usa a mensagem genérica quando nada é excluído", async () => {
    expect(await deleteMenu(RECORD_ID)).toEqual({
      ok: false,
      error: "Erro ao excluir o cardápio",
    });
  });
});
