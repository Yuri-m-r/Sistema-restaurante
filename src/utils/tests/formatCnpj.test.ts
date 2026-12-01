import { describe, it, expect } from "vitest";
import { formatCnpj } from "../formatCnpj";

describe("formatCnpj", () => {
  it("deve retornar uma string vazia quando receber uma string vazia", () => {
    expect(formatCnpj("")).toBe("");
  });

  it("deve formatar um CNPJ completo", () => {
    expect(formatCnpj("12345678000195")).toBe("12.345.678/0001-95");
  });

  it("deve formatar um CNPJ parcialmente preenchido", () => {
    expect(formatCnpj("12345")).toBe("12.345");
  });

  it("deve aceitar um CNPJ que já possui máscara", () => {
    expect(formatCnpj("12.345.678/0001-95")).toBe("12.345.678/0001-95");
  });

  it("deve converter letras minúsculas para maiúsculas", () => {
    expect(formatCnpj("ab123456cd7890")).toBe("AB.123.456/CD78-90");
  });

  it("deve remover caracteres especiais", () => {
    expect(formatCnpj("12@34#56!78$00%01&95")).toBe("12.345.678/0001-95");
  });

  it("deve limitar a entrada a 14 caracteres válidos", () => {
    expect(formatCnpj("123456780001951234")).toBe("12.345.678/0001-95");
  });

  it("deve permitir letras apenas nas 12 primeiras posições", () => {
    expect(formatCnpj("ABCDEFGHIJKL1234")).toBe("AB.CDE.FGH/IJKL-12");
  });

  it("deve remover letras das duas últimas posições", () => {
    expect(formatCnpj("123456780001AB")).toBe("12.345.678/0001");
  });

  it("deve retornar somente números e letras válidos", () => {
    expect(formatCnpj("!@#$%^&*()")).toBe("");
  });
});
