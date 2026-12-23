"use client";
// ------------- Import react -------------
import { useState } from "react";
// ------------- Import router -------------
import Link from "next/link";
//------------- Import types -------------
import type { LoginFormValues } from "../types/authType";
// ------------- Import formik -------------
import { Formik, Form, Field, ErrorMessage } from "formik";
import { validationLoginSchema } from "../validation/authSchema";
// ------------- Import api -------------
import { signIn } from "../api/authApi";

export const Login = () => {
  // ------------- State -------------
  const [submitError, setSubmitError] = useState<string | null>(null);

  // ------------- Initial values -------------
  const initialValues: LoginFormValues = {
    email: "",
    password: "",
  };

  // ------------- Handle submit -------------
  const handleSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);

    try {
      await signIn({
        email: values.email.trim(),
        password: values.password,
      });
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Não foi possível entrar. Tente novamente.");
      }
    }
  };

  // ------------- Render -------------
  return (
    <section className="home">
      <div className="home__card">
        <h1 className="home__title">Entrar</h1>
        <p className="home__subtitle">
          Acesse o Sistema Restaurante com seu e-mail e senha.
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
            validationSchema={validationLoginSchema}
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
                    autoComplete="current-password"
                    className="input"
                  />
                  <ErrorMessage
                    name="password"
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
                  {isSubmitting ? "Entrando..." : "Entrar"}
                </button>
              </Form>
            )}
          </Formik>

          {/* ------------- Sign up link ------------- */}
          <p className="home__subtitle">
            Ainda não tem conta?{" "}
            <Link href="/signup" className="btn btn--ghost btn--sm">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};
