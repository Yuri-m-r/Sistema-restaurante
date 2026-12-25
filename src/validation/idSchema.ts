import * as Yup from "yup";

// ------------- Record id schema -------------
export const validationIdSchema = Yup.string()
  .required("Identificador inválido.")
  .uuid("Identificador inválido.");
