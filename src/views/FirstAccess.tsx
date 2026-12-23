"use client";
// ------------- Import react -------------
import { useState } from "react";
//------------- Import types -------------
import type { FirstAccessModal } from "../types/companyType";
//------------- Import components -------------
import { CreateCompanyModal } from "../components/CreateCompanyModal";
import { AcceptInviteModal } from "../components/AcceptInviteModal";
//------------- Import hooks -------------
import { useSignOut } from "../hooks/useSignOut";

export const FirstAccess = () => {
  // ------------- State -------------
  const [openModal, setOpenModal] = useState<FirstAccessModal>(null);
  const { handleSignOut, signOutError, isSigningOut } = useSignOut();

  // ------------- Handle close modal -------------
  const handleCloseModal = () => setOpenModal(null);

  // ------------- Render -------------
  return (
    <section className="home">
      <div className="home__card">
        <h1 className="home__title">Primeiro acesso</h1>
        <p className="home__subtitle">
          Sua conta ainda não está vinculada a nenhuma empresa. Escolha como
          deseja continuar.
        </p>

        {/* ------------- Options ------------- */}
        <div className="home__nav">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setOpenModal("create-company")}
          >
            Criar uma empresa
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setOpenModal("accept-invite")}
          >
            Entrar por convite
          </button>
        </div>

        {/* ------------- Sign out ------------- */}
        <div className="home__nav">
          {signOutError && (
            <p role="alert" className="alert alert--error">
              {signOutError}
            </p>
          )}

          <button
            type="button"
            className="btn btn--ghost"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? "Saindo..." : "Sair"}
          </button>
        </div>
      </div>

      {/* ------------- Modals ------------- */}
      {openModal === "create-company" && (
        <CreateCompanyModal onClose={handleCloseModal} />
      )}

      {openModal === "accept-invite" && (
        <AcceptInviteModal onClose={handleCloseModal} />
      )}
    </section>
  );
};
