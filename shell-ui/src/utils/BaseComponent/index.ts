import ModifierUtils from '../ModifierUtils';
import TypeGuard from '@portfolio/utilities/TypeGuard';
import type { T_AttributeChangeHandler } from '../../types';

/**
 * @description Creates a base class with observed and additional readable attributes.
 *
 * @param attributes - Attribute names for the component.
 * @param attributes.observed - Attribute names observed by the browser.
 * @param attributes.notObserved - Additional attribute names read by getProps.
 * @returns An abstract custom element base class.
 * @throws {TypeError} If either attribute list is not an array of strings.
 *
 * @example
 * class TextElement extends BaseComponent({ observed: ['text'], notObserved: ['as'] }) {
 *     protected attributeHandlers = new Map<'text', T_AttributeChangeHandler>();
 * }
 */
export default function BaseComponent<
    const O extends readonly string[],
    const N extends readonly string[] = readonly [],
>({ observed, notObserved }: { observed: O; notObserved?: N }) {
    if (!TypeGuard.isArray(observed) || !observed.every(TypeGuard.isString)) {
        throw new TypeError('Component must define observed as an array of strings');
    }
    if (
        !TypeGuard.isUndefined(notObserved) &&
        (!TypeGuard.isArray(notObserved) || !notObserved.every(TypeGuard.isString))
    ) {
        throw new TypeError('Component must define notObserved as an array of strings');
    }

    const observedAttributes: readonly string[] = [...observed];
    const allAttributes: readonly string[] = [...observed, ...(notObserved ?? [])];

    abstract class Component extends HTMLElement {
        /** @description Attribute names observed by the browser. */
        static readonly observedAttributes = observedAttributes;

        /** @description All attribute names read by getProps. */
        static readonly allAttributes = allAttributes;

        /** @description Provides utilities for updating modifier classes. */
        protected modifierUtils = new ModifierUtils();

        /** @description Maps observed attribute names to their change handlers. */
        protected abstract attributeHandlers: ReadonlyMap<O[number], T_AttributeChangeHandler>;

        /**
         * @description Dispatches an attribute change to its handler when a child element exists.
         *
         * @param name - The changed attribute name.
         * @param previous - The previous attribute value.
         * @param next - The new attribute value.
         */
        attributeChangedCallback(
            name: O[number],
            previous: string | null,
            next: string | null,
        ): void {
            const element = this.firstElementChild;
            if (!element) return;

            this.attributeHandlers.get(name)?.(element, previous, next);
        }

        /**
         * @description Reads the current values of allAttributes, including unobserved attributes.
         *
         * @returns Attribute names and values, with null for missing attributes.
         * @throws {TypeError} If the component does not define a valid allAttributes array.
         *
         * @example
         * this.getProps(); // { text: 'Hello', as: null }
         */
        getProps(): Record<O[number] | N[number], string | null> {
            if (
                !('allAttributes' in this.constructor) ||
                !TypeGuard.isArray(this.constructor.allAttributes) ||
                !this.constructor.allAttributes.every(TypeGuard.isString)
            ) {
                throw new TypeError('Component must define allAttributes as an array of strings');
            }

            return Object.fromEntries(
                this.constructor.allAttributes.map((attr) => [attr, this.getAttribute(attr)]),
            ) as Record<O[number] | N[number], string | null>;
        }
    }

    return Component;
}
