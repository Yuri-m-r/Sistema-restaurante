"use client";
// ------------- Import react -------------
import { useState } from "react";
// ------------- Import router -------------
import Link from "next/link";
//------------- Import types -------------
import type { SignUpFormValues } from "../types/authType";
// ------------- Import formik -------------
import { Formik, Form, Field, ErrorMessage } from "formik";
import { validationSignUpSchema } from "../validation/authSchema";
// ------------- Import api -------------
import { signUp } from "../api/authApi";

export const SignUp = () => {
  // ------------- State -------------
  const [submitError, setSubmitError] = useState<string | null>(null);

  // ------------- Initial values -------------
  const initialValues: SignUpFormValues = {
    email: "",
    password: "",
    confirmPassword: "",
  };

  // ------------- Handle submit -------------
  const handleSubmit = async (values: SignUpFormValues) => {
    setSubmitError(null);

    try {
      await signUp({
        email: values.email.trim(),
        password: values.password,
      });
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Não foi possível criar a conta. Tente novamente.");
      }
    }
  };

  // ------------- Render -------------
  return (
    <section className="home">
      <div className="home__card">
        <h1 className="home__title">Criar conta</h1>
        <p className="home__subtitle">
          Informe seu e-mail e escolha uma senha para começar.
        </p>

        <div className="home__nav">
          {/* ------------- Show status messages ------------- */}
          {submitError && (
            <p role="alert" className="alert alert--error">
              {submitError}
            </p>
          )}

          <Formik
            initialValues={initialValues}
            validationSchema={validationSignUpSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="form" noValidate>
                {/* ------------- Fields ------------- */}
                <div className="field">
                  <label htmlFor="email" className="label">
                    E-mail
                  </label>
                  <Field
                    name="email"
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="input"
                  />
                  <ErrorMessage
                    name="email"
                    component="p"
                    className="field-error"
                  />
                </div>

                <div className="field">
                  <label htmlFor="password" className="label">
                    Senha
                  </label>
                  <Field
                    name="password"
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    className="input"
                  />
                  <ErrorMessage
                    name="password"
                    component="p"
                    className="field-error"
                  />
                </div>

                <div className="field">
                  <label htmlFor="confirmPassword" className="label">
                    Confirmar senha
                  </label>
                  <Field
                    name="confirmPassword"
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    className="input"
                  />
                  <ErrorMessage
                    name="confirmPassword"
                    component="p"
                    className="field-error"
                  />
                </div>

                {/* ------------- Submit button ------------- */}
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Criando conta..." : "Criar conta"}
                </button>
              </Form>
            )}
          </Formik>

          {/* ------------- Login link ------------- */}
          <p className="home__subtitle">
            Já tem uma conta?{" "}
            <Link href="/login" className="btn btn--ghost btn--sm">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};
