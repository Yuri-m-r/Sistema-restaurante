import { Suspense } from "react";
import { TechDataSheets } from "../../../../views/TechDataSheets";

export default function TechDataSheetsPage() {
  // Suspense is required by useSearchParams (used inside useSearchQuery).
  return (
    <Suspense
      fallback={
        <p role="status" className="status-text">
          Carregando...
        </p>
      }
    >
      <TechDataSheets />
    </Suspense>
  );
}
