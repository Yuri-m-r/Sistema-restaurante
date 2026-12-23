"use client";
// ------------- Import react -------------
import { useState } from "react";
//------------- Import components -------------
import { SendInviteModal } from "../components/SendInviteModal";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";
// ------------- Format date -------------
const formatDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString("pt-BR");

export const OwnerPage = () => {
  // ------------- Context -------------
  const { authState } = useAuth();

  // ------------- State -------------
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  // ------------- Render -------------
  if (authState.status !== "authenticated") return null;

  const { company } = authState.companyMembership;

  return (
    <section className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Empresa</h1>
          <p className="page__subtitle">Dados da sua empresa.</p>
        </div>
      </header>

      {/* ------------- Company data ------------- */}
      <div className="summary">
        <div>
          <p className="summary__label">Nome</p>
          <p className="summary__value">{company.name}</p>
        </div>

        <div>
          <p className="summary__label">CNPJ</p>
          <p className="summary__value">{company.cnpj}</p>
        </div>

        <div>
          <p className="summary__label">Criada em</p>
          <p className="summary__value">{formatDate(company.createdAt)}</p>
        </div>
      </div>

      <button
        type="button"
        className="btn btn--primary"
        onClick={() => setIsInviteModalOpen(true)}
      >
        Convidar administrador
      </button>

      {/* ------------- Modals ------------- */}
      {isInviteModalOpen && (
        <SendInviteModal onClose={() => setIsInviteModalOpen(false)} />
      )}
    </section>
  );
};
