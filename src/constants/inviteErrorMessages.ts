// ------------- Manage invites error messages -------------
export const manageInviteErrorMessages: Record<string, string> = {
  ZC001: "Sua sessão expirou. Entre novamente para continuar.",
  ZC006: "Apenas o proprietário pode gerenciar convites.",
  ZC007: "Convite não encontrado ou já utilizado.",
};

export const getManageInviteErrorMessage = (code: string, fallback: string) =>
  manageInviteErrorMessages[code] ?? fallback;
