import Fastest from 'fastest-validator'

import { Rule, RuleValidator } from '../interfaces/rule.js'
import { availableMobileCodes } from '../schemas/index.js'

/**
 * `phoneNumber` rule: a Ukrainian mobile number without `+`: `380`, an operator code from {@link availableMobileCodes}, then 7 digits.
 *
 * @example
 * { phone: { type: 'phoneNumber' } } // '380671234567'
 */
export class PhoneNumberValidationRule implements Rule {
    private checkPattern: RegExp

    constructor() {
        // eslint-disable-next-line security/detect-non-literal-regexp
        this.checkPattern = new RegExp(String.raw`^38(${availableMobileCodes.map((code) => `0${code}`).join('|')})\d{7}$`) // nosemgrep: eslint.detect-non-literal-regexp
    }

    getName(): string {
        return 'phoneNumber'
    }

    getMessage(): string {
        return "The '{field}' field must be a string and valid phone number. E.g. 380xxxxxxx!"
    }

    getRule(validator: Fastest): RuleValidator {
        /**
         * Signature: function(value, field, parent, errors, context)
         */
        return ({ messages }) => {
            const source = `
                if (typeof value !== 'string' || !${this.checkPattern.toString()}.test(value)) {
                    ${validator.makeError({ type: 'phoneNumber', actual: 'value', messages })}
                }

                return value;
            `

            return {
                source,
            }
        }
    }
}
