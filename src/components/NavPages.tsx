import { NavLink } from "react-router-dom";
import { navLinks } from "../constants/navLinks";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";
import { useSignOut } from "../hooks/useSignOut";

const getLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "nav-link nav-link--active" : "nav-link";

export const NavPages = () => {
  // ------------- State -------------
  const { authState } = useAuth();
  const { handleSignOut, signOutError, isSigningOut } = useSignOut();

  const isOwner =
    authState.status === "authenticated" &&
    authState.companyMembership.membership.role === "owner";

  // ------------- Render -------------
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <NavLink to="/home" end className="brand">
          Sistema Restaurante
        </NavLink>

        <div className="nav-list">
          <nav aria-label="Navegação principal" className="nav-list">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={getLinkClass}>
                {link.label}
              </NavLink>
            ))}

            {/* ------------- Owner link ------------- */}
            {isOwner && (
              <NavLink to="/ownerPage" className={getLinkClass}>
                Empresa
              </NavLink>
            )}
          </nav>

          {/* ------------- Sign out button ------------- */}
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? "Saindo..." : "Sair"}
          </button>
        </div>
      </div>
      {/* ------------- Show status messages ------------- */}
      {signOutError && (
        <div className="app-header__inner">
          <p role="alert" className="alert alert--error">
            {signOutError}
          </p>
        </div>
      )}
    </header>
  );
};
