import { describe, expect, expectTypeOf, it } from 'vitest';
import DefaultTypeGuard, { TypeGuard as NamedTypeGuard } from '@portfolio/utilities/TypeGuard';
import { TypeGuard } from '../index.js';

describe('TypeGuard', () => {
    it('exports the same class as the default subpath export', () => {
        expect(DefaultTypeGuard).toBe(TypeGuard);
    });

    it('exports the same class as the named subpath export', () => {
        expect(NamedTypeGuard).toBe(TypeGuard);
    });

    it.each([
        ['', true],
        ['text', true],
        [1, false],
        [null, false],
        [new String('text'), false],
    ])('isString(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isString(value)).toBe(expected);
    });

    it.each([
        [0, true],
        [-1.5, true],
        [Number.MAX_VALUE, true],
        [NaN, false],
        [Infinity, false],
        [-Infinity, false],
        ['1', false],
        [null, false],
    ])('isNumber(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isNumber(value)).toBe(expected);
    });

    it.each([
        [true, true],
        [false, true],
        [0, false],
        ['true', false],
        [null, false],
    ])('isBoolean(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isBoolean(value)).toBe(expected);
    });

    it.each([
        [{}, true],
        [new Date(0), true],
        [Object.create(null), true],
        [[], false],
        [null, false],
        [undefined, false],
        ['object', false],
        [() => {}, false],
    ])('isObject(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isObject(value)).toBe(expected);
    });

    it.each([
        [{}, true],
        [Object.create({ inherited: true }), true],
        [Object.defineProperty({}, 'hidden', { value: 1 }), true],
        [{ [Symbol('key')]: 1 }, true],
        [new Date(0), true],
        [{ key: undefined }, false],
        [[], false],
        [null, false],
        ['text', false],
    ])('isEmptyObject(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isEmptyObject(value)).toBe(expected);
    });

    it.each([
        [[], true],
        [[1, 'a'], true],
        [{}, false],
        ['array', false],
        [null, false],
    ])('isArray(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isArray(value)).toBe(expected);
    });

    it.each([
        [[], true],
        [[undefined], false],
        [Array(1), false],
        [{ length: 0 }, false],
        [null, false],
    ])('isEmptyArray(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isEmptyArray(value)).toBe(expected);
    });

    it.each([
        [null, true],
        [undefined, false],
        [0, false],
    ])('isNull(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isNull(value)).toBe(expected);
    });

    it.each([
        [undefined, true],
        [null, false],
        [0, false],
    ])('isUndefined(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isUndefined(value)).toBe(expected);
    });

    it.each([
        [null, true],
        [undefined, true],
        [0, false],
        [false, false],
        ['', false],
        [NaN, false],
    ])('isNullish(%s) returns %s', (value, expected) => {
        expect(TypeGuard.isNullish(value)).toBe(expected);
    });

    it('narrows nullish and non-nullish values', () => {
        const check = (value: string | null | undefined) => {
            if (TypeGuard.isNullish(value)) {
                expectTypeOf(value).toEqualTypeOf<null | undefined>();

                return 'nullish';
            }

            expectTypeOf(value).toEqualTypeOf<string>();

            return value;
        };

        expect(check('')).toBe('');
    });

    it('narrows empty arrays without excluding other arrays in the false branch', () => {
        const check = (value: readonly unknown[] | null) => {
            if (TypeGuard.isEmptyArray(value)) {
                expectTypeOf(value).toEqualTypeOf<readonly []>();

                return 'empty';
            }

            expectTypeOf(value).toEqualTypeOf<readonly unknown[] | null>();

            return 'not empty';
        };

        expect(check([1])).toBe('not empty');
    });

    it('narrows empty objects without excluding other objects in the false branch', () => {
        const check = (value: object | string) => {
            if (TypeGuard.isEmptyObject(value)) {
                expectTypeOf(value).toExtend<object>();

                return 'empty';
            }

            expectTypeOf(value).toEqualTypeOf<object | string>();

            return 'not empty';
        };

        expect(check({ key: 1 })).toBe('not empty');
    });

    it('narrows finite numbers without excluding other numbers from the false branch', () => {
        const check = (value: number | string) => {
            if (TypeGuard.isNumber(value)) {
                expectTypeOf(value).toExtend<number>();

                return value.toFixed();
            }

            expectTypeOf(value).toEqualTypeOf<number | string>();

            return String(value);
        };

        expect(check(NaN)).toBe('NaN');
    });

    it('narrows non-array objects without excluding arrays from the false branch', () => {
        const check = (value: object | string) => {
            if (TypeGuard.isObject(value)) {
                expectTypeOf(value).toExtend<object>();

                return 'object';
            }

            expectTypeOf(value).toEqualTypeOf<object | string>();

            return Array.isArray(value) ? 'array' : value;
        };

        expect(check([])).toBe('array');
    });
});
