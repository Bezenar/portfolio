import { describe, expect, expectTypeOf, it } from 'vitest';
import type TextElement from '../../components/Text';
import CreateElement from './index';

describe('CreateElement', () => {
    it('sets an attribute by name and value', () => {
        const element = new CreateElement('div').setAttribute('id', 'example').elementNode;

        expect(element.getAttribute('id')).toBe('example');
    });

    it('sets attributes from an object', () => {
        const element = new CreateElement('div').setAttribute({
            id: 'example',
            title: 'Hello',
        }).elementNode;

        expect([element.getAttribute('id'), element.getAttribute('title')]).toEqual([
            'example',
            'Hello',
        ]);
    });

    it('adds string, array and enabled conditional class names', () => {
        const element = new CreateElement('div').setClassNames('base', ['primary', 'compact'], {
            active: true,
            disabled: false,
        }).elementNode;

        expect([...element.classList]).toEqual(['base', 'primary', 'compact', 'active']);
    });

    it('does not remove an existing class when its condition is false', () => {
        const element = new CreateElement('div')
            .setClassNames('active')
            .setClassNames({ active: false }).elementNode;

        expect(element.classList.contains('active')).toBe(true);
    });

    it('propagates errors for class names containing whitespace', () => {
        const builder = new CreateElement('div');

        expect(() => builder.setClassNames('two classes')).toThrow();
    });

    it('accepts a CreateElement instance as content', () => {
        const child = new CreateElement('span');
        const parent = new CreateElement('div').content(child);

        expect(parent.elementNode.firstChild).toBe(child.elementNode);
    });

    it('appends text as text rather than HTML', () => {
        const element = new CreateElement('div').content('<strong>Hello</strong>').elementNode;

        expect(element.innerHTML).toBe('&lt;strong&gt;Hello&lt;/strong&gt;');
    });

    it('appends mixed content in order', () => {
        const node = document.createElement('em');
        node.textContent = 'node';
        const child = new CreateElement('strong').content('builder');
        const element = new CreateElement('div').content(['text ', node, child]).elementNode;

        expect(element.innerHTML).toBe('text <em>node</em><strong>builder</strong>');
    });

    it('accepts a single DOM node as content', () => {
        const child = document.createElement('span');
        const parent = new CreateElement('div').content(child);

        expect(parent.elementNode.firstChild).toBe(child);
    });

    it('infers the element type for a built-in tag', () => {
        expectTypeOf(new CreateElement('input').elementNode).toEqualTypeOf<HTMLInputElement>();
    });

    it('infers the element type for a registered custom tag', () => {
        expectTypeOf<CreateElement<'text-element'>['elementNode']>().toEqualTypeOf<TextElement>();
    });

    it('uses HTMLElement for an unknown tag', () => {
        expectTypeOf<CreateElement<'unknown-widget'>['elementNode']>().toEqualTypeOf<HTMLElement>();
    });
});
