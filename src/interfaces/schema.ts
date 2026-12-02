/**
 * Regex-based input validation in a serializable form: used in Design System input `validation` lists sent to the app,
 * or as a `pattern` in server-side schemas.
 */
export interface ParameterValidation {
    /** Pattern source for the `RegExp` constructor. */
    regexp: string
    /** `RegExp` flags, e.g. `['i', 'g']`. */
    flags: string[]
    /** User-facing error message in Ukrainian. */
    errorMessage: string
}
