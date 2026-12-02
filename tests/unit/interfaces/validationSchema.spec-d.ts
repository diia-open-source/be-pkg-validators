import { ObjectId } from 'bson'

import { ValidationSchema } from '../../../src/index'

const schemaOf = <T>(schema: ValidationSchema<T>): ValidationSchema<T> => schema

const untyped = (schema: ValidationSchema): ValidationSchema => schema

describe('ValidationSchema', () => {
    it('checks rules of required fields against the field type', () => {
        schemaOf<{ a: string }>({ a: { type: 'string' } })
        // @ts-expect-error number rule for a string field
        schemaOf<{ a: string }>({ a: { type: 'number' } })
    })

    it('checks rules of optional and nullable fields against the field type', () => {
        schemaOf<{ a?: string; b: number | null }>({ a: { type: 'string', optional: true }, b: { type: 'number', nullable: true } })
        // @ts-expect-error number rule for an optional string field
        schemaOf<{ a?: string }>({ a: { type: 'number', optional: true } })
        // @ts-expect-error number rule for a nullable string field
        schemaOf<{ a: string | null }>({ a: { type: 'number', nullable: true } })
    })

    it('checks props of optional nested objects', () => {
        schemaOf<{ o?: { x: string } }>({ o: { type: 'object', optional: true, props: { x: { type: 'string' } } } })
        // @ts-expect-error number rule for a nested string field
        schemaOf<{ o?: { x: string } }>({ o: { type: 'object', optional: true, props: { x: { type: 'number' } } } })
        // @ts-expect-error nested field is not described
        schemaOf<{ o?: { x: string } }>({ o: { type: 'object', optional: true, props: {} } })
    })

    it('checks items of optional arrays', () => {
        schemaOf<{ a?: string[] }>({ a: { type: 'array', optional: true, items: { type: 'string' } } })
        // @ts-expect-error number rule for string items
        schemaOf<{ a?: string[] }>({ a: { type: 'array', optional: true, items: { type: 'number' } } })
    })

    it('accepts any and enum rules for array items', () => {
        schemaOf<{ a: { x: string }[] }>({ a: { type: 'array', items: { type: 'any' } } })
        schemaOf<{ a?: ('x' | 'y')[] }>({ a: { type: 'array', optional: true, items: { type: 'enum', values: ['x', 'y'] } } })
    })

    it('accepts custom rules on optional fields', () => {
        schemaOf<{ d?: Date; id?: ObjectId; b?: Buffer; phone?: string }>({
            d: { type: 'customDate', optional: true },
            id: { type: 'objectId', optional: true },
            b: { type: 'buffer', optional: true },
            phone: { type: 'phoneNumber', optional: true },
        })
    })

    it('keeps a schema without a type argument loose', () => {
        untyped({ anything: 'string', list: { type: 'array', items: 'number' }, nested: { type: 'object', props: { x: 'number' } } })
    })
})
