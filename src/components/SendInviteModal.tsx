// ------------- Import react -------------
import { useState } from "react";
//------------- Import types -------------
import type { SendInviteModalProps } from "../types/companyType";
// ------------- Import api -------------
import { listCompanyInvites } from "../api/companyApi";
import {
  cancelCompanyInvite,
  createCompanyInvite,
} from "../api/server/companyActions";
//------------- Import components -------------
import { Modal } from "./Modal";
//------------- Import hooks -------------
import { useFetch } from "../hooks/useFetch";

// ------------- Constants -------------
const LOAD_ERROR_MESSAGE = "Não foi possível carregar os convites.";

// ------------- Format date -------------
const formatDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString("pt-BR");

export const SendInviteModal = ({ onClose }: SendInviteModalProps) => {
  // ------------- State -------------
  const [actionError, setActionError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { response, refetch } = useFetch({
    fetcher: listCompanyInvites,
    errorMessage: LOAD_ERROR_MESSAGE,
    keepPreviousData: true,
  });

  const isBusy = isCreating || cancelingId !== null;

  // ------------- Handle create invite -------------
  const handleCreate = async () => {
    setActionError(null);
    setIsCreating(true);

    try {
      const result = await createCompanyInvite();

      if (!result.ok) {
        setActionError(result.error);
        return;
      }

      refetch();
    } catch (error) {
      console.error(error);
      setActionError("Não foi possível gerar o convite. Tente novamente.");
    } finally {
      setIsCreating(false);
    }
  };

  // ------------- Handle cancel invite -------------
  const handleCancel = async (inviteId: string) => {
    setActionError(null);
    setCancelingId(inviteId);

    try {
      const result = await cancelCompanyInvite(inviteId);

      if (!result.ok) {
        setActionError(result.error);
        return;
      }

      refetch();
    } catch (error) {
      console.error(error);
      setActionError("Não foi possível cancelar o convite. Tente novamente.");
    } finally {
      setCancelingId(null);
    }
  };

  // ------------- Handle copy code -------------
  const handleCopy = async (inviteId: string, code: string) => {
    setActionError(null);

    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(inviteId);
    } catch (error) {
      console.error(error);
      setActionError("Não foi possível copiar o código.");
    }
  };

  // ------------- Render -------------
  return (
    <Modal title="Convites" size="lg" onClose={onClose} isBusy={isBusy}>
      <p className="page__subtitle">
        Gere um código e envie para a pessoa. Ela entra na empresa como
        administrador. Cada código vale por 7 dias e só pode ser usado uma vez.
      </p>

      {/* ------------- Show status messages ------------- */}
      {actionError && (
        <p role="alert" className="alert alert--error">
          {actionError}
        </p>
      )}

      {response.status === "loading" && (
        <p role="status" className="status-text">
          Carregando...
        </p>
      )}

      {response.status === "error" && (
        <p role="alert" className="alert alert--error">
          {response.error}
        </p>
      )}

      {/* ------------- Invites list ------------- */}
      {response.status === "success" && response.data.length === 0 && (
        <p className="empty-state">Nenhum convite pendente.</p>
      )}

      {response.status === "success" && response.data.length > 0 && (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Expira em</th>
                <th scope="col">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {response.data.map((invite) => (
                <tr key={invite.id}>
                  <td>
                    <strong>{invite.code}</strong>
                  </td>
                  <td>{formatDate(invite.expiresAt)}</td>
                  <td>
                    <div className="card__actions">
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => handleCopy(invite.id, invite.code)}
                      >
                        {copiedId === invite.id ? "Copiado" : "Copiar"}
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => handleCancel(invite.id)}
                        disabled={isBusy}
                      >
                        {cancelingId === invite.id
                          ? "Cancelando..."
                          : "Cancelar"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ------------- Footer buttons ------------- */}
      <div className="modal__footer">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onClose}
          disabled={isBusy}
        >
          Fechar
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={handleCreate}
          disabled={isBusy}
        >
          {isCreating ? "Gerando..." : "Gerar convite"}
        </button>
      </div>
    </Modal>
  );
};
