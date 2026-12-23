import { Suspense } from "react";
import { Menus } from "../../../../views/Menus";

export default function MenusPage() {
  // Suspense is required by useSearchParams (used inside useSearchQuery).
  return (
    <Suspense
      fallback={
        <p role="status" className="status-text">
          Carregando...
        </p>
      }
    >
      <Menus />
    </Suspense>
  );
}
