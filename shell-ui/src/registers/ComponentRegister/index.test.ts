import { afterEach, describe, expect, expectTypeOf, it } from 'vitest';
import type TextElement from '@atoms/Text';
import ComponentRegister from '@registers/ComponentRegister';
import '../../cmpRegistry';

afterEach(() => {
    document.body.replaceChildren();
});

describe('ComponentRegister', () => {
    it('registers a custom element under the provided name', () => {
        class Element extends HTMLElement {}
        new ComponentRegister().registerComponent('register-element-test', Element);

        expect(customElements.get('register-element-test')).toBe(Element);
    });

    it('returns the instance for chaining', () => {
        class Element extends HTMLElement {}
        const register = new ComponentRegister();

        expect(register.registerComponent('register-chain-test', Element)).toBe(register);
    });

    it('passes options for a customized built-in element', () => {
        class Button extends HTMLButtonElement {}
        new ComponentRegister().registerComponent('register-button-test', Button, {
            extends: 'button',
        });

        expect(document.createElement('button', { is: 'register-button-test' })).toBeInstanceOf(
            Button,
        );
    });

    it('propagates errors for an invalid custom element name', () => {
        class Element extends HTMLElement {}

        expect(() => new ComponentRegister().registerComponent('invalid', Element)).toThrow();
    });

    it('propagates errors when a name is already registered', () => {
        class FirstElement extends HTMLElement {}
        class SecondElement extends HTMLElement {}
        const register = new ComponentRegister();
        register.registerComponent('register-duplicate-name-test', FirstElement);

        expect(() =>
            register.registerComponent('register-duplicate-name-test', SecondElement),
        ).toThrow();
    });

    it('propagates errors when a constructor is already registered', () => {
        class Element extends HTMLElement {}
        const register = new ComponentRegister();
        register.registerComponent('register-first-name-test', Element);

        expect(() => register.registerComponent('register-second-name-test', Element)).toThrow();
    });

    it('registers the shell text element for use in the document', () => {
        const element = document.createElement('text-element');
        element.setAttribute('text', 'Hello');
        document.body.appendChild(element);

        expect(element.textContent).toBe('Hello');
    });

    it('infers TextElement when creating a text-element', () => {
        expectTypeOf(document.createElement('text-element')).toEqualTypeOf<TextElement>();
    });
});
