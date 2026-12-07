import { z } from "zod";

/** Uniform return type for admin server actions consumed by <AdminForm>. */
export interface ActionState {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: string[];
}

export const idle: ActionState = { status: "idle" };

export function fromZodError(error: z.ZodError): ActionState {
  const errors = error.issues.map((i) => `${i.path.join(".") || "Form"}: ${i.message}`);
  return { status: "error", message: "Please fix the following:", errors };
}

export function fail(message: string): ActionState {
  return { status: "error", message };
}

export function ok(message = "Saved."): ActionState {
  return { status: "success", message };
}
