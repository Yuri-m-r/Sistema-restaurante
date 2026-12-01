import * as Yup from "yup";

// ------------- Constants -------------
const CNPJ_MASK_REGEX =
  /^[A-Z0-9]{2}\.[A-Z0-9]{3}\.[A-Z0-9]{3}\/[A-Z0-9]{4}-\d{2}$/;

// ------------- Create company schema -------------
export const validationCreateCompanySchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required("Campo obrigatório")
    .max(100, "O nome deve ter no máximo 100 caracteres"),
  cnpj: Yup.string()
    .required("Campo obrigatório")
    .matches(
      CNPJ_MASK_REGEX,
      "Digite o CNPJ completo no formato 00.000.000/0000-00",
    ),
});

// ------------- Accept invite schema -------------
export const validationAcceptInviteSchema = Yup.object().shape({
  code: Yup.string()
    .trim()
    .required("Campo obrigatório")
    .matches(/^[A-Za-z0-9]{10}$/, "O código deve ter 10 letras ou números"),
});
