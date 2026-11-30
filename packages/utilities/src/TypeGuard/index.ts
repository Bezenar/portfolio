declare const finiteNumber: unique symbol;
declare const nonArrayObject: unique symbol;
declare const emptyObject: unique symbol;

// Subsets need distinct types so a failed guard does not exclude numbers or objects.
type FiniteNumber = number & { readonly [finiteNumber]: true };
type NonArrayObject = object & { readonly [nonArrayObject]: true };
type EmptyObject = NonArrayObject & { readonly [emptyObject]: true };

/**
 * @description Provides static type guards for values of unknown type.
 */
export default class TypeGuard {
    /**
     * @description Checks whether a value is a primitive string.
     *
     * @param value - The value to check.
     * @returns Whether the value is a string.
     *
     * @example
     * TypeGuard.isString('hello'); // true
     */
    static isString(value: unknown): value is string {
        return typeof value === 'string';
    }

    /**
     * @description Checks whether a value is a finite number, excluding NaN and infinities.
     *
     * @param value - The value to check.
     * @returns Whether the value is a finite number.
     *
     * @example
     * TypeGuard.isNumber(Infinity); // false
     */
    static isNumber(value: unknown): value is FiniteNumber {
        return typeof value === 'number' && Number.isFinite(value);
    }

    /**
     * @description Checks whether a value is a primitive boolean.
     *
     * @param value - The value to check.
     * @returns Whether the value is a boolean.
     *
     * @example
     * TypeGuard.isBoolean(false); // true
     */
    static isBoolean(value: unknown): value is boolean {
        return typeof value === 'boolean';
    }

    /**
     * @description Checks for a non-null object other than an array. Empty objects
     * and class instances are accepted; functions are excluded.
     *
     * @param value - The value to check.
     * @returns Whether the value is a non-array object.
     *
     * @example
     * TypeGuard.isObject({}); // true
     */
    static isObject(value: unknown): value is NonArrayObject {
        return typeof value === 'object' && !TypeGuard.isNull(value) && !TypeGuard.isArray(value);
    }

    /**
     * @description Checks whether a non-array object has no own enumerable
     * string-keyed properties. Symbol and non-enumerable properties are ignored.
     *
     * @param value - The value to check.
     * @returns Whether the value is an empty object.
     *
     * @example
     * TypeGuard.isEmptyObject({}); // true
     */
    static isEmptyObject(value: unknown): value is EmptyObject {
        return TypeGuard.isObject(value) && Object.keys(value).length === 0;
    }

    /**
     * @description Checks whether a value is an array and narrows it to a readonly
     * array of unknown elements.
     *
     * @param value - The value to check.
     * @returns Whether the value is an array.
     *
     * @example
     * TypeGuard.isArray([]); // true
     */
    static isArray(value: unknown): value is readonly unknown[] {
        return Array.isArray(value);
    }

    /**
     * @description Checks whether a value is an array with no elements.
     *
     * @param value - The value to check.
     * @returns Whether the value is an empty array.
     *
     * @example
     * TypeGuard.isEmptyArray([]); // true
     */
    static isEmptyArray(value: unknown): value is readonly [] {
        return TypeGuard.isArray(value) && value.length === 0;
    }

    /**
     * @description Checks whether a value is null.
     *
     * @param value - The value to check.
     * @returns Whether the value is null.
     *
     * @example
     * TypeGuard.isNull(null); // true
     */
    static isNull(value: unknown): value is null {
        return value === null;
    }

    /**
     * @description Checks whether a value is undefined.
     *
     * @param value - The value to check.
     * @returns Whether the value is undefined.
     *
     * @example
     * TypeGuard.isUndefined(undefined); // true
     */
    static isUndefined(value: unknown): value is undefined {
        return value === undefined;
    }

    /**
     * @description Checks whether a value is null or undefined.
     *
     * @param value - The value to check.
     * @returns Whether the value is nullish.
     *
     * @example
     * TypeGuard.isNullish(null); // true
     */
    static isNullish(value: unknown): value is null | undefined {
        return TypeGuard.isNull(value) || TypeGuard.isUndefined(value);
    }
}

export { TypeGuard };
