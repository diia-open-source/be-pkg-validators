import Fastest, { MessagesType } from 'fastest-validator'

import { Rule, RuleValidator } from '../interfaces/rule.js'

const PATTERN = /^[\da-f]{24}$/i

/**
 * `objectId` rule: a 24-character hex string, case-insensitive.
 *
 * `ObjectId` instances are rejected, and `convert` has no effect: the value stays a string.
 *
 * @example
 * { userId: { type: 'objectId' } }
 */
export class ObjectIdValidationRule implements Rule {
    getName(): string {
        return 'objectId'
    }

    getMessage(): string {
        return "The '{field}' field must be an objectId string!"
    }

    getRule(validator: Fastest): RuleValidator {
        /**
         * Signature: function(value, field, parent, errors, context)
         */
        return ({ messages }: { messages: MessagesType }) => {
            const source = `
                if (typeof value !== 'string' || !${PATTERN.toString()}.test(value)) {
                    ${validator.makeError({ type: 'objectId', actual: 'value', messages })}
                }

                return value;
            `

            return {
                source,
            }
        }
    }
}
