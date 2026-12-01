// ------------- Import types -------------
import type { TechDataSheetViewModalProps } from "../types/techDataSheetType";

// ------------- Import hooks/components/utils -------------
import { useTechDataSheetItem } from "../hooks/useTechDataSheetItem";
import { TechDataSheetDetails } from "./TechDataSheetDetails";
import { Modal } from "./Modal";
import { handlePrint } from "../utils/handlePrint";

export const TechDataSheetViewModal = ({
  onClose,
  dataSheet,
}: TechDataSheetViewModalProps) => {
  // ------------- Get tech data sheet items -------------
  const { response } = useTechDataSheetItem(dataSheet.id);

  // ------------- Combine data -------------
  const techDataSheetsWithItems =
    response.status === "success"
      ? [
          {
            techDataSheet: dataSheet,
            itemsDetails: response.data,
          },
        ]
      : [];

  // ------------- Render -------------
  return (
    <Modal title="Ficha técnica" onClose={onClose} size="lg">
      {response.status === "loading" && (
        <p role="status" className="status-text">
          Carregando ficha técnica...
        </p>
      )}

      {response.status === "error" && (
        <p role="alert" className="alert alert--error">
          {response.error}
        </p>
      )}

      {response.status === "success" && (
        <TechDataSheetDetails
          techDataSheetsWithItems={techDataSheetsWithItems}
        />
      )}

      <div className="modal__footer">
        <button type="button" className="btn btn--secondary" onClick={onClose}>
          Fechar
        </button>

        <button
          type="button"
          className="btn btn--secondary"
          disabled={response.status !== "success"}
          onClick={handlePrint}
        >
          Imprimir para PDF
        </button>
      </div>
    </Modal>
  );
};
