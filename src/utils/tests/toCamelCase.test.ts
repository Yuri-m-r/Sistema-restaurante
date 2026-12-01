import { describe, expect, it } from "vitest";
import { toCamelCase } from "../toCamelCase";

describe("toCamelCase", () => {
  it("deve converter propriedades snake_case para camelCase", () => {
    const data = {
      company_id: "123",
      created_at: "2026-11-24",
      last_revision: "2026-11-20",
    };

    const result = toCamelCase(data);

    expect(result).toEqual({
      companyId: "123",
      createdAt: "2026-11-24",
      lastRevision: "2026-11-20",
    });
  });

  it("deve preservar propriedades que já estão em camelCase", () => {
    const data = {
      companyId: "123",
      createdAt: "2026-11-24",
      name: "Ficha técnica",
    };

    const result = toCamelCase(data);

    expect(result).toEqual(data);
  });

  it("deve preservar valores de objetos aninhados sem converter suas propriedades", () => {
    const data = {
      company_id: "123",
      product: {
        product_id: "456",
        product_name: "Arroz",
      },
    };

    const result = toCamelCase(data);

    expect(result).toEqual({
      companyId: "123",
      product: {
        product_id: "456",
        product_name: "Arroz",
      },
    });
  });

  it("deve converter propriedades snake_case de objetos aninhados quando convertidos individualmente", () => {
    const data = {
      company_id: "123",
      product: {
        product_id: "456",
        product_name: "Arroz",
      },
    };

    const result = {
      ...toCamelCase<{ company_id: string }>(data),
      product: toCamelCase(data.product),
    };

    expect(result).toEqual({
      companyId: "123",
      product: {
        productId: "456",
        productName: "Arroz",
      },
    });
  });

  it("deve retornar um objeto vazio quando receber um objeto vazio", () => {
    const result = toCamelCase({});

    expect(result).toEqual({});
  });
});
