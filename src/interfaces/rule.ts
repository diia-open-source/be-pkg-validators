import Fastest, { MessagesType, ValidationSchema } from 'fastest-validator'

/**
 * fastest-validator custom rule factory: receives the rule's schema and messages and returns the JS source
 * of the checker function `(value, field, parent, errors, context)`, which must `return value`.
 * Set `sanitized: true` when the source reassigns `value`, so the converted value is written back to the parent object.
 */
export type RuleValidator = (param: { messages: MessagesType; schema: ValidationSchema }) => { source: string; sanitized?: boolean }

/** Custom rule type registered by `AppValidator`. */
export interface Rule {
    /** Rule type used as `type` in schemas and as the key of its error message. */
    getName(): string
    /** Error message template; `{field}` is replaced with the field path. */
    getMessage(): string
    /**
     * Builds the checker for this rule type.
     *
     * @param validator - fastest-validator instance, used to generate error-reporting code via `makeError`.
     */
    getRule(validator: Fastest): RuleValidator
}
