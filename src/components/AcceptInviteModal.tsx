// ------------- Import react -------------
import { useState } from "react";
import type { ChangeEvent } from "react";
// ------------- Import formik -------------
import { Formik, Form, Field, ErrorMessage } from "formik";
import { validationAcceptInviteSchema } from "../validation/companySchema";
//------------- Import types -------------
import type {
  AcceptInviteFormValues,
  AcceptInviteModalProps,
} from "../types/companyType";
// ------------- Import api -------------
import { acceptCompanyInvite } from "../api/server/companyActions";
//------------- Import components -------------
import { Modal } from "./Modal";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";

export const AcceptInviteModal = ({ onClose }: AcceptInviteModalProps) => {
  // ------------- Context -------------
  const { setCompanyMembership } = useAuth();

  // ------------- State -------------
  const [submitError, setSubmitError] = useState<string | null>(null);

  // ------------- Initial values -------------
  const initialValues: AcceptInviteFormValues = {
    code: "",
  };

  // ------------- Handle submit -------------
  const handleSubmit = async (values: AcceptInviteFormValues) => {
    setSubmitError(null);

    try {
      const result = await acceptCompanyInvite({
        code: values.code,
      });

      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      setCompanyMembership(result.data);
    } catch (error) {
      // Network failure or outdated page: the action was not reached
      console.error(error);
      setSubmitError("Não foi possível aceitar o convite. Tente novamente.");
    }
  };

  // ------------- Render -------------
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationAcceptInviteSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, setFieldValue }) => (
        <Modal
          title="Entrar por convite"
          onClose={onClose}
          isBusy={isSubmitting}
        >
          <Form className="form" noValidate>
            {/* ------------- Show status messages ------------- */}
            {submitError && (
              <p role="alert" className="alert alert--error">
                {submitError}
              </p>
            )}

            {/* ------------- Fields ------------- */}
            <div className="field">
              <label htmlFor="code" className="label">
                Código do convite
              </label>
              <Field
                name="code"
                id="code"
                type="text"
                autoComplete="off"
                className="input"
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFieldValue(
                    "code",
                    event.target.value
                      .replace(/[^A-Za-z0-9]/g, "")
                      .toUpperCase(),
                  )
                }
              />
              <ErrorMessage name="code" component="p" className="field-error" />
            </div>

            {/* ------------- Footer buttons ------------- */}
            <div className="modal__footer">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Entrando..." : "Entrar na empresa"}
              </button>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
};
