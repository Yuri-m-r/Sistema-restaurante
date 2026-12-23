import { Suspense } from "react";
import { Products } from "../../../../views/Products";

export default function ProductsPage() {
  // Suspense is required by useSearchParams (used inside useSearchQuery).
  return (
    <Suspense
      fallback={
        <p role="status" className="status-text">
          Carregando...
        </p>
      }
    >
      <Products />
    </Suspense>
  );
}
