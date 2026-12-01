import * as Yup from "yup";
// ------------- Login schema -------------
export const validationLoginSchema = Yup.object().shape({
  email: Yup.string()
    .trim()
    .required("Campo obrigatório")
    .email("Digite um e-mail válido"),
  password: Yup.string()
    .required("Campo obrigatório")
    .matches(/^\S+$/, "A senha não pode conter espaços em branco"),
});

// ------------- Sign up schema -------------
export const validationSignUpSchema = validationLoginSchema.shape({
  password: Yup.string()
    .required("Campo obrigatório")
    .matches(/^\S+$/, "A senha não pode conter espaços em branco")
    .min(6, "A senha deve ter no mínimo 6 caracteres"),
  confirmPassword: Yup.string()
    .required("Campo obrigatório")
    .oneOf([Yup.ref("password")], "As senhas não coincidem"),
});
