import Fastest from 'fastest-validator'

import { Rule, RuleValidator } from '../interfaces/rule.js'

/**
 * `internationalPhoneNumber` rule: a string with a phone number in a loose international format:
 * optional `+` and country code, optional area code in parentheses, digit groups separated by spaces, dots or dashes.
 *
 * @example
 * { phone: { type: 'internationalPhoneNumber' } } // '+48 123 456 789', '+1 (555) 123-4567'
 */
export class InternationalPhoneNumberValidationRule implements Rule {
    private checkPattern = /^\+?\d{1,4}?[\s.-]?\(?\d{1,3}?\)?(?:[\s.-]?\d{1,4}){2}[\s.-]?\d{1,9}$/g

    getName(): string {
        return 'internationalPhoneNumber'
    }

    getMessage(): string {
        return "The '{field}' field must be a string and valid international phone number!"
    }

    getRule(validator: Fastest): RuleValidator {
        /**
         * Signature: function(value, field, parent, errors, context)
         */
        return ({ messages }) => {
            const source = `
                if (typeof value !== 'string' || !${this.checkPattern.toString()}.test(value)) {
                    ${validator.makeError({ type: 'internationalPhoneNumber', actual: 'value', messages })}
                }

                return value;
            `

            return {
                source,
            }
        }
    }
}
