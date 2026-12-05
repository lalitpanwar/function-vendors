/** Typed result for Server Actions written in TypeScript (same shape as lib/apiResponse.js). */
export type Result<T = null> =
  | { success: true; message: string; data: T }
  | { success: false; message: string; errors: Record<string, string> };

export const ok = <T>(message: string, data: T): Result<T> => ({ success: true, message, data });

export const fail = (message: string, errors: Record<string, string> = {}): Result<never> => ({
  success: false,
  message,
  errors,
});

export const invalid = (errors: Record<string, string>): Result<never> => fail("Form me galti hai. Red wale fields dekho.", errors);
