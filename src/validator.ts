import FastestValidator, { ValidationSchema } from 'fastest-validator'

import { ErrorCode, ErrorType, ValidationError, ValidationErrorField } from '@diia-inhouse/errors'

import { Rule } from './interfaces/rule.js'
import {
    BufferValidationRule,
    DateValidationRule,
    ObjectIdValidationRule,
    PhoneNumberValidationRule,
    VersionValidationRule,
} from './rules/index.js'
import { InternationalPhoneNumberValidationRule } from './rules/internationalPhoneNumber.js'

/**
 * Schema validator built on fastest-validator that throws {@link ValidationError} instead of returning an error list.
 *
 * Registers the custom rule types `buffer`, `customDate`, `objectId`, `phoneNumber`,
 * `internationalPhoneNumber` and `version`, so they can be used as `type` in any schema.
 *
 * @example
 * const validator = new AppValidator()
 *
 * validator.validate({ phone: '380671234567' }, { phone: { type: 'phoneNumber' } })
 */
export class AppValidator {
    private readonly validator: FastestValidator

    private customRules: Rule[]

    constructor() {
        this.customRules = [
            new BufferValidationRule(),
            new DateValidationRule(),
            new ObjectIdValidationRule(),
            new PhoneNumberValidationRule(),
            new InternationalPhoneNumberValidationRule(),
            new VersionValidationRule(),
        ]

        this.validator = new FastestValidator({ messages: this.getCustomValidatorsMessages(), useNewCustomCheckerFunction: true })

        this.addCustomValidationRules()
    }

    /**
     * Binds `schema` to a reusable check function with the same contract as {@link AppValidator.validate}.
     *
     * The schema is not precompiled: fastest-validator compiles it again on every call of the returned function.
     *
     * @param schema - fastest-validator schema to bind.
     * @returns Function that returns `true` for valid params and throws {@link ValidationError} otherwise.
     */
    compile(schema: ValidationSchema): (params: unknown) => boolean {
        return (params: unknown): boolean => this.validate(params, schema)
    }

    /**
     * Validates `params` against `schema`.
     *
     * Rules with `convert: true` (and other sanitizing rules) mutate `params` in place.
     *
     * @param params - Value to validate.
     * @param schema - fastest-validator schema; may use the custom rule types registered by this class.
     * @param errorType - {@link ErrorType} set on the thrown error; the errors package default is used when omitted.
     * @returns Always `true`; invalid params never return.
     * @throws {ValidationError} With HTTP 422, process code {@link ErrorCode.ValidationError} and the list of failed fields in `data.errors`.
     */
    validate(params: unknown, schema: ValidationSchema, errorType?: ErrorType): boolean {
        const res = this.validator.validate(params, schema) as true | ValidationErrorField[]

        if (res !== true) {
            throw new ValidationError(res, ErrorCode.ValidationError, errorType)
        }

        return true
    }

    private getCustomValidatorsMessages(): Record<string, string> {
        const res: Record<string, string> = {}

        for (const rule of this.customRules) {
            res[rule.getName()] = rule.getMessage()
        }

        return res
    }

    private addCustomValidationRules(): void {
        for (const rule of this.customRules) {
            this.validator.add(rule.getName(), rule.getRule(this.validator))
        }
    }
}
