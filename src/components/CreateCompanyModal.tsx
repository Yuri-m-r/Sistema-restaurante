// ------------- Import react -------------
import { useState } from "react";
import type { ChangeEvent } from "react";
// ------------- Import formik -------------
import { Formik, Form, Field, ErrorMessage } from "formik";
import { validationCreateCompanySchema } from "../validation/companySchema";
//------------- Import types -------------
import type {
  CreateCompanyFormValues,
  CreateCompanyModalProps,
} from "../types/companyType";
// ------------- Import api -------------
import { createCompany } from "../api/companyApi";
//------------- Import components -------------
import { Modal } from "./Modal";
//------------- Import hooks -------------
import { useAuth } from "../hooks/useAuth";
//------------- Import utils -------------
import { formatCnpj } from "../utils/formatCnpj";

export const CreateCompanyModal = ({ onClose }: CreateCompanyModalProps) => {
  // ------------- Context -------------
  const { setCompanyMembership } = useAuth();

  // ------------- State -------------
  const [submitError, setSubmitError] = useState<string | null>(null);

  // ------------- Initial values -------------
  const initialValues: CreateCompanyFormValues = {
    name: "",
    cnpj: "",
  };

  // ------------- Handle submit -------------
  const handleSubmit = async (values: CreateCompanyFormValues) => {
    setSubmitError(null);

    try {
      const companyMembership = await createCompany({
        name: values.name,
        cnpj: values.cnpj,
      });

      setCompanyMembership(companyMembership);
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Não foi possível criar a empresa. Tente novamente.");
      }
    }
  };

  // ------------- Render -------------
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationCreateCompanySchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, setFieldValue }) => (
        <Modal title="Criar empresa" onClose={onClose} isBusy={isSubmitting}>
          <Form className="form" noValidate>
            {/* ------------- Show status messages ------------- */}
            {submitError && (
              <p role="alert" className="alert alert--error">
                {submitError}
              </p>
            )}

            {/* ------------- Fields ------------- */}
            <div className="field">
              <label htmlFor="name" className="label">
                Nome da empresa
              </label>
              <Field
                name="name"
                id="name"
                type="text"
                autoComplete="organization"
                maxLength={100}
                className="input"
              />
              <ErrorMessage name="name" component="p" className="field-error" />
            </div>

            <div className="field">
              <label htmlFor="cnpj" className="label">
                CNPJ
              </label>
              <Field
                name="cnpj"
                id="cnpj"
                type="text"
                autoComplete="off"
                placeholder="00.000.000/0000-00"
                className="input"
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFieldValue("cnpj", formatCnpj(event.target.value))
                }
              />
              <ErrorMessage name="cnpj" component="p" className="field-error" />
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
                {isSubmitting ? "Criando..." : "Criar empresa"}
              </button>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
};
