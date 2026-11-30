import { describe, expect, expectTypeOf, it, vi } from 'vitest';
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

    it('sets an event handler by name', () => {
        const handler = vi.fn();
        const button = new CreateElement('button').setEvent('onclick', handler).elementNode;

        button.click();

        expect(handler).toHaveBeenCalledWith(expect.any(MouseEvent));
    });

    it('sets multiple event handlers from an object', () => {
        const onClick = vi.fn();
        const onKeyDown = vi.fn();
        const button = new CreateElement('button').setEvent({
            onclick: onClick,
            onkeydown: onKeyDown,
        }).elementNode;

        button.click();
        button.dispatchEvent(new KeyboardEvent('keydown'));

        expect([onClick.mock.calls.length, onKeyDown.mock.calls.length]).toEqual([1, 1]);
    });

    it('replaces an existing event handler', () => {
        const previous = vi.fn();
        const next = vi.fn();
        const button = new CreateElement('button')
            .setEvent('onclick', previous)
            .setEvent('onclick', next).elementNode;

        button.click();

        expect([previous.mock.calls.length, next.mock.calls.length]).toEqual([0, 1]);
    });

    it('removes an event handler when set to null', () => {
        const handler = vi.fn();
        const button = new CreateElement('button')
            .setEvent('onclick', handler)
            .setEvent('onclick', null).elementNode;

        button.click();

        expect(handler).not.toHaveBeenCalled();
    });

    it('does not replace existing handlers when given an empty event record', () => {
        const handler = vi.fn();
        const button = new CreateElement('button')
            .setEvent('onclick', handler)
            .setEvent({}).elementNode;

        button.click();

        expect(handler).toHaveBeenCalledOnce();
    });

    it('passes the created element to ref', () => {
        const callback = vi.fn();
        const element = new CreateElement('input').ref(callback).elementNode;

        expect(callback).toHaveBeenCalledWith(element);
    });

    it('supports chaining after ref', () => {
        const element = new CreateElement('button').ref(() => {}).content('Submit').elementNode;

        expect(element.textContent).toBe('Submit');
    });

    it('propagates errors thrown by a ref callback', () => {
        const error = new Error('ref failed');

        expect(() =>
            new CreateElement('div').ref(() => {
                throw error;
            }),
        ).toThrow(error);
    });

    it('infers event and ref types for the selected tag', () => {
        const button = new CreateElement('button');
        button.setEvent('onclick', (event) => {
            expectTypeOf(event).toEqualTypeOf<
                Parameters<NonNullable<HTMLButtonElement['onclick']>>[0]
            >();
        });
        button.setEvent({
            onclick: (event) => {
                expectTypeOf(event).toEqualTypeOf<
                    Parameters<NonNullable<HTMLButtonElement['onclick']>>[0]
                >();
            },
            onkeydown: (event) => {
                expectTypeOf(event).toEqualTypeOf<KeyboardEvent>();
            },
        });
        new CreateElement('input').ref((element) => {
            expectTypeOf(element).toEqualTypeOf<HTMLInputElement>();
        });

        const invalidEvents = () => {
            // @ts-expect-error Non-event properties cannot be set as events.
            button.setEvent('id', () => {});
            // @ts-expect-error Unknown event properties are not accepted.
            button.setEvent({ onimaginary: () => {} });
            // @ts-expect-error Click handlers must accept mouse events.
            button.setEvent('onclick', (event: KeyboardEvent) => event.key);
            // @ts-expect-error Each object handler must match its own event.
            button.setEvent({ onclick: (event: KeyboardEvent) => event.key, onkeydown: () => {} });
        };

        expectTypeOf(invalidEvents).toBeFunction();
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
