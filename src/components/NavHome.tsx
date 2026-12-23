"use client";
import Link from "next/link";
import { navLinks } from "../constants/navLinks";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";
import { useSignOut } from "../hooks/useSignOut";

export const NavHome = () => {
  // ------------- State -------------
  const { authState } = useAuth();
  const { handleSignOut, signOutError, isSigningOut } = useSignOut();

  const isOwner =
    authState.status === "authenticated" &&
    authState.companyMembership.membership.role === "owner";

  // ------------- Render -------------
  return (
    <section className="home">
      <div className="home__card">
        <h1 className="home__title">Sistema Restaurante</h1>
        <p className="home__subtitle">Escolha uma área para começar</p>

        <nav aria-label="Menu principal" className="home__nav">
          {navLinks.map((link) => (
            <Link key={link.to} href={link.to} className="home__link">
              {link.label}
              <span aria-hidden="true" className="home__arrow">
                →
              </span>
            </Link>
          ))}

          {/* ------------- Owner link ------------- */}
          {isOwner && (
            <Link href="/ownerPage" className="home__link">
              Empresa
              <span aria-hidden="true" className="home__arrow">
                →
              </span>
            </Link>
          )}
        </nav>

        {/* ------------- Sign out ------------- */}
        <div className="home__nav">
          {signOutError && (
            <p role="alert" className="alert alert--error">
              {signOutError}
            </p>
          )}

          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? "Saindo..." : "Sair"}
          </button>
        </div>
      </div>
    </section>
  );
};
