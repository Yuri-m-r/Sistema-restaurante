import { describe, it, expect } from "vitest";
import { getRedirectPath } from "../getRedirectPath";
import type { AuthState } from "../../types/authType";
import type { Session } from "@supabase/supabase-js";
describe("getRedirectPath", () => {
  it("deve redirecionar usuários não autenticados para o login", () => {
    const authState: AuthState = {
      status: "unauthenticated",
    };

    expect(getRedirectPath(authState)).toBe("/login");
  });

  it("deve redirecionar usuários sem empresa para o primeiro acesso", () => {
    const authState: AuthState = {
      status: "no-company",
      session: {} as Session,
    };

    expect(getRedirectPath(authState)).toBe("/first-access");
  });

  it("deve redirecionar o proprietário para a página de administração", () => {
    const authState = {
      status: "authenticated",
      companyMembership: {
        membership: {
          role: "owner",
        },
      },
    } as AuthState;

    expect(getRedirectPath(authState)).toBe("/ownerPage");
  });

  it("deve redirecionar membros para a página inicial", () => {
    const authState = {
      status: "authenticated",
      companyMembership: {
        membership: {
          role: "admin",
        },
      },
    } as AuthState;

    expect(getRedirectPath(authState)).toBe("/home");
  });

  it("deve retornar null quando o estado estiver carregando", () => {
    const authState: AuthState = {
      status: "loading",
    };

    expect(getRedirectPath(authState)).toBeNull();
  });

  it("deve retornar null quando ocorrer um erro de autenticação", () => {
    const authState: AuthState = {
      status: "error",
      // Adicione aqui as propriedades obrigatórias do seu tipo,
      // caso existam.
    } as AuthState;

    expect(getRedirectPath(authState)).toBeNull();
  });
});
