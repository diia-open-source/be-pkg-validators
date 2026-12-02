import { DateTime } from 'luxon'

import { CheckerFunctionError, ListValidationSchema, ParameterValidation, StringRule } from '../interfaces/index.js'

/** Ukrainian mobile operator codes without the leading `0`, e.g. `67` for `067`. */
export const availableMobileCodes: string[] = [
    '39',
    '50',
    '63',
    '66',
    '67',
    '68',
    '73',
    '77',
    '91',
    '92',
    '93',
    '94',
    '95',
    '96',
    '97',
    '98',
    '99',
    '75',
    '77,',
]

/** Ukrainian mobile number in the `+380XXXXXXXXX` format. */
export const phoneNumberValidation: ParameterValidation = {
    regexp: String.raw`^\+380(${availableMobileCodes.join('|')})\d{7}$`,
    flags: ['i', 'g'],
    errorMessage: 'Упс, ви ввели неправильний номер телефону. Використовуйте формат + 38 (0ХХ) ХХХ ХХ ХХ.',
}

/** Ukrainian mobile number in the `380XXXXXXXXX` format, without `+`. */
export const phoneNumberWithoutPlusValidation: ParameterValidation = {
    regexp: String.raw`^380(${availableMobileCodes.join('|')})\d{7}$`,
    flags: ['i', 'g'],
    errorMessage: 'Упс, ви ввели неправильний номер телефону. Використовуйте формат 38 (0ХХ) ХХХ ХХ ХХ.',
}

/** Email address with a top-level domain of 2 to 64 letters. */
export const emailValidation: ParameterValidation = {
    regexp: String.raw`^([a-zA-Z0-9_%+-]{1,}\.){0,}[a-zA-Z0-9_%+-]{1,}@([a-zA-Z0-9_%+-]{1,}\.){1,}[A-Za-z]{2,64}$`,
    flags: ['i'],
    errorMessage: 'Упс, ви ввели неправильний email. Виправте дані або спробуйте іншу пошту.',
}

/**
 * Email address like {@link emailValidation} whose top-level domain does not start with `ru` or `su`.
 * This also rejects unrelated domains such as `.run` or `.surf`.
 */
export const emailRuValidation: ParameterValidation = {
    regexp: String.raw`^([a-zA-Z0-9_%+-]{1,}\.){0,}[a-zA-Z0-9_%+-]{1,}@([a-zA-Z0-9_%+-]{1,}\.){1,}(?!ru|su)[A-Za-z]{2,64}$`,
    flags: ['i'],
    errorMessage: 'Йой, це ж електронна адреса з російським доменом. Ми не можемо її прийняти. Спробуйте іншу скриньку, будь ласка.',
}

/**
 * Builds a pagination schema with optional `skip` and `limit`, both converted to numbers.
 *
 * @param min - Lower bound for both `skip` and `limit`.
 * @param max - Upper bound for `limit`.
 */
export function getListValidationSchema(min = 0, max = 100): ListValidationSchema {
    return {
        skip: { type: 'number', convert: true, min, optional: true },
        limit: { type: 'number', convert: true, min, max, optional: true },
    }
}

/**
 * Builds a rule for a non-empty string that luxon parses with `format`. The value stays a string.
 *
 * @param format - luxon format tokens; the default is an ISO 8601 UTC timestamp with milliseconds.
 * @param optional - Allow `undefined` or `null`; an empty string is still rejected.
 *
 * @example
 * { birthDate: getStringDateSchema('dd.MM.yyyy') }
 */
export function getStringDateSchema(format = `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'`, optional = false): StringRule {
    return {
        type: 'string',
        empty: false,
        custom: (value: string, errors: CheckerFunctionError[]): string => {
            if (optional && !value) {
                return value
            }

            if (!optional && !value) {
                errors.push({ type: 'string', messages: `The date is required in the ${format} format!` })

                return value
            }

            const isValid = DateTime.fromFormat(value, format).isValid

            if (!isValid) {
                errors.push({ type: 'string', messages: `The date must be a valid date string ${format} format!` })

                return value
            }

            return value
        },
        optional,
    }
}
