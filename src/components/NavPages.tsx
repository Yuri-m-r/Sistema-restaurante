"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "../constants/navLinks";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";
import { useSignOut } from "../hooks/useSignOut";

// ------------- Active link (current path and subpaths) -------------
const getNavLinkProps = (pathname: string, href: string) => {
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return {
    href,
    className: isActive ? "nav-link nav-link--active" : "nav-link",
    "aria-current": isActive ? ("page" as const) : undefined,
  };
};

export const NavPages = () => {
  // ------------- State -------------
  const { authState } = useAuth();
  const { handleSignOut, signOutError, isSigningOut } = useSignOut();
  const pathname = usePathname();

  const isOwner =
    authState.status === "authenticated" &&
    authState.companyMembership.membership.role === "owner";

  // ------------- Render -------------
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link
          href="/home"
          className="brand"
          aria-current={pathname === "/home" ? "page" : undefined}
        >
          Sistema Restaurante
        </Link>

        <div className="nav-list">
          <nav aria-label="Navegação principal" className="nav-list">
            {navLinks.map((link) => (
              <Link key={link.to} {...getNavLinkProps(pathname, link.to)}>
                {link.label}
              </Link>
            ))}

            {/* ------------- Owner link ------------- */}
            {isOwner && (
              <Link {...getNavLinkProps(pathname, "/ownerPage")}>Empresa</Link>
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
