import FastestValidator from 'fastest-validator'

import { DateValidationRule } from '../../../src/rules'

describe('dateValidationRule', () => {
    const rule = new DateValidationRule()

    const validator = new FastestValidator({
        messages: {
            [rule.getName()]: rule.getMessage(),
        },
    })

    validator.add(rule.getName(), rule.getRule(validator))

    const ruleError = (customDate: unknown): unknown[] => [
        {
            type: rule.getName(),
            actual: customDate,
            message: rule.getMessage().replace('{field}', rule.getName()),
            field: rule.getName(),
        },
    ]

    const invalidDates = [
        1,
        false,
        new Date(Date.UTC(2024, 0, 1)),
        'string',
        'abc01.01.2024xyz',
        '01.01.2024, 10:00:00',
        '1.1.2024',
        '32.01.2024',
        '00.01.2024',
        '01.13.2024',
        '31.04.2024',
        '29.02.2023',
    ]

    describe('default behavior', () => {
        const compiledRule = validator.compile({ customDate: { type: rule.getName() } })

        it.each(['01.01.2024', '29.02.2024', '31.12.1999'])('accepts %s and keeps it a string', (customDate) => {
            const params = { customDate }

            expect(compiledRule(params)).toBe(true)
            expect(params.customDate).toBe(customDate)
        })

        it.each(invalidDates)('rejects %s', (customDate) => {
            expect(compiledRule({ customDate })).toEqual(ruleError(customDate))
        })
    })

    describe('convert', () => {
        const compiledRule = validator.compile({ customDate: { type: rule.getName(), convert: true } })

        it('replaces the value with a Date at UTC midnight', () => {
            const params = { customDate: '29.02.2024' }

            expect(compiledRule(params)).toBe(true)
            expect(params.customDate).toEqual(new Date(Date.UTC(2024, 1, 29)))
        })

        it.each(invalidDates)('rejects %s without converting it', (customDate) => {
            const params = { customDate }

            expect(compiledRule(params)).toEqual(ruleError(customDate))
            expect(params.customDate).toBe(customDate)
        })
    })
})
