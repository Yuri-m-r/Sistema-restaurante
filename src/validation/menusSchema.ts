import * as Yup from "yup";
import { weekDayOptions } from "../constants/weekDayOptions";
import { emptyStringToUndefined } from "../utils/yupHelpers";

const techDataSheetForm = Yup.object().shape({
  techDataSheetId: Yup.string().required("Selecione uma ficha técnica"),
  portionsPredicted: Yup.number()
    .transform(emptyStringToUndefined)
    .typeError("Digite uma quantidade válida")
    .required("Informe a quantidade")
    .moreThan(0, "A quantidade deve ser maior que zero")
    .integer("O valor deve ser um número inteiro"),
});

export const validationMenuSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required("Campo obrigatório")
    .max(30, "O cardápio deve ter no máximo 30 caracteres"),
  weekDay: Yup.string()
    .oneOf(
      weekDayOptions.map((option) => option.value),
      "Selecione um dia válido",
    )
    .required("Selecione um dia"),
  techDataSheetsForm: Yup.array()
    .of(techDataSheetForm)
    .min(1, "Adicione ao menos um preparo"),
});

// ------------- Payload received by the Server Actions -------------
export const validationMenuPayloadSchema = validationMenuSchema
  .omit(["techDataSheetsForm"])
  .shape({
    menuItems: Yup.array()
      .of(techDataSheetForm)
      .min(1, "Adicione ao menos um preparo")
      .required("Adicione ao menos um preparo"),
  });
