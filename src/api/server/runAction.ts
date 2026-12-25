import "server-only";
// ------------- Import yup -------------
import { ValidationError } from "yup";
//------------- Import validation -------------
import { validationIdSchema } from "../../validation/idSchema";
//------------- Import types -------------
import type { ActionResult } from "../../types/sharedType";

// ------------- Expected error with a message that can be shown -------------
export class ActionError extends Error {
  constructor(message: string) {
    super(message);

    this.name = "ActionError";
  }
}

type InputSchema = {
  validate: (
    value: unknown,
    options: { stripUnknown: boolean },
  ) => Promise<unknown>;
};

// ------------- Validate object received from the browser -------------
export const parseInput = async <T>(
  schema: InputSchema,
  input: unknown,
): Promise<T> => {
  if (typeof input !== "object" || input === null) {
    throw new ActionError("Dados inválidos.");
  }

  return (await schema.validate(input, { stripUnknown: true })) as T;
};

// ------------- Validate record id -------------
export const parseId = (id: unknown) => validationIdSchema.validate(id);

// ------------- Run operation and convert errors into a result -------------
export const runAction = async <T>(
  fallbackMessage: string,
  operation: () => Promise<T>,
): Promise<ActionResult<T>> => {
  try {
    return { ok: true, data: await operation() };
  } catch (error) {
    if (error instanceof ActionError || error instanceof ValidationError) {
      return { ok: false, error: error.message };
    }

    console.error(error);

    return { ok: false, error: fallbackMessage };
  }
};
