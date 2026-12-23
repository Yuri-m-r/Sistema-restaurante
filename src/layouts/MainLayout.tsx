import type { PropsWithChildren } from "react";
import { NavPages } from "../components/NavPages";

export const MainLayout = ({ children }: PropsWithChildren) => {
  return (
    <div className="app-shell">
      <NavPages />
      <main id="conteudo" className="app-main">
        {children}
      </main>
    </div>
  );
};
