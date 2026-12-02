import Fastest from 'fastest-validator'

import { Rule, RuleValidator } from '../interfaces/rule.js'

/**
 * `customDate` rule: a `DD.MM.YYYY` string that is an existing calendar date.
 *
 * With `convert: true` the value is replaced with a `Date` at UTC midnight.
 *
 * @example
 * { birthDate: { type: 'customDate', convert: true } }
 */
export class DateValidationRule implements Rule {
    /**
     * @param checkPattern - Pattern the string must match before it is split by `.` into day, month and year.
     */
    // oxlint-disable-next-line typescript/no-inferrable-types -- isolatedDeclarations requires explicit annotation
    constructor(private readonly checkPattern: RegExp = /^(?:\d{2}\.){2}\d{4}$/) {}

    getName(): string {
        return 'customDate'
    }

    getMessage(): string {
        return "The '{field}' field must be a valid date string format (DD.MM.YYYY)!"
    }

    getRule(validator: Fastest): RuleValidator {
        /**
         * Signature: function(value, field, parent, errors, context)
         */
        return ({ schema, messages }) => {
            const sanitized = schema.convert === true
            const source = `
                var parts = typeof value === 'string' && ${this.checkPattern.toString()}.test(value) ? value.split('.') : null;
                var date = parts && new Date(Date.UTC(+parts[2], parts[1] - 1, +parts[0]));
                if (!date || date.getUTCFullYear() !== +parts[2] || date.getUTCMonth() !== parts[1] - 1 || date.getUTCDate() !== +parts[0]) {
                    ${validator.makeError({ type: 'customDate', actual: 'value', messages })}
                    return value;
                }

                ${sanitized ? 'value = date;' : ''}
                return value;
            `

            return {
                sanitized,
                source,
            }
        }
    }
}
