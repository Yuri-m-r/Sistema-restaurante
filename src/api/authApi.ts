// ------------- Import api -------------
import { supabase } from "./supabaseClient";

// ------------- Import types -------------
import type { Session } from "@supabase/supabase-js";
import type { Credentials } from "../types/authType";

// ------------- Auth error messages -------------
const authErrorMessages: Record<string, string> = {
  invalid_credentials: "E-mail ou senha inválidos.",
  email_not_confirmed: "Confirme seu e-mail antes de entrar.",
  user_banned: "Este usuário está bloqueado.",
  over_request_rate_limit:
    "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
  // ------------- Sign up errors -------------
  user_already_exists: "Já existe uma conta cadastrada com este e-mail.",
  email_exists: "Já existe uma conta cadastrada com este e-mail.",
  email_address_invalid: "Digite um e-mail válido.",
  weak_password: "A senha é muito fraca. Escolha uma senha mais forte.",
  signup_disabled: "O cadastro de novas contas está desativado.",
  over_email_send_rate_limit:
    "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
};

const getAuthErrorMessage = (code: string | undefined, fallback: string) => {
  if (code && authErrorMessages[code]) return authErrorMessages[code];
  return fallback;
};

// ------------- Sign in -------------
export const signIn = async ({ email, password }: Credentials) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(
      getAuthErrorMessage(
        error.code,
        "Não foi possível entrar. Tente novamente.",
      ),
    );
  }

  return data.session;
};

// ------------- Sign up -------------
export const signUp = async ({ email, password }: Credentials) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    throw new Error(
      getAuthErrorMessage(
        error.code,
        "Não foi possível criar a conta. Tente novamente.",
      ),
    );
  }

  return data.session;
};

// ------------- Sign out -------------
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(
      getAuthErrorMessage(
        error.code,
        "Não foi possível sair. Tente novamente.",
      ),
    );
  }
};

// ------------- Subscribe to auth changes -------------
export const subscribeToAuthChanges = (
  callback: (session: Session | null) => void,
) => {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });

  return () => data.subscription.unsubscribe();
};
