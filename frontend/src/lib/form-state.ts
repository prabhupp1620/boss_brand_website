/**
 * Shared form-state shape for the contact and quote actions.
 *
 * This deliberately lives OUTSIDE `app/actions.ts`: a `"use server"` module may
 * only export async functions. Exporting a plain object from there compiles,
 * but the client receives `undefined` instead of the value — which surfaces as
 * a confusing "cannot read properties of undefined" on first render.
 */
export interface FormState {
  ok: boolean;
  /** Field name -> message. Empty when the submission is valid. */
  errors: Record<string, string>;
  /** Echoed back so the client can repopulate after a failed submit. */
  values: Record<string, string>;
  reference?: string;
  message?: string;
}

export const EMPTY_FORM_STATE: FormState = { ok: false, errors: {}, values: {} };
