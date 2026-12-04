import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import type { T_AttributeChangeHandler } from '../../types';
import BaseComponent from '@utils/BaseComponent';

const handleText = vi.fn((_next: string | null, _previous?: string | null) => {});
const handlers: ReadonlyMap<'text' | 'other', T_AttributeChangeHandler> = new Map([
    ['text', handleText],
]);

class WithoutObservedAttributes extends BaseComponent({ observed: [], notObserved: ['text'] }) {
    protected attributeHandlers = new Map<never, T_AttributeChangeHandler>();
}

class WithObservedAttributes extends BaseComponent({ observed: ['text', 'size'] }) {
    protected attributeHandlers = new Map<'text' | 'size', T_AttributeChangeHandler>();
}

class WithAdditionalAttributes extends BaseComponent({
    observed: ['text', 'size'],
    notObserved: ['as'],
}) {
    protected attributeHandlers = new Map<'text' | 'size', T_AttributeChangeHandler>();
}

class WithAttributeHandlers extends BaseComponent({ observed: ['text', 'other'] }) {
    protected attributeHandlers = handlers;
}

class WithNoAttributes extends BaseComponent({ observed: [] }) {
    protected attributeHandlers = new Map<never, T_AttributeChangeHandler>();
}

customElements.define('base-component-no-observed-test', WithoutObservedAttributes);
customElements.define('base-component-attributes-test', WithObservedAttributes);
customElements.define('base-component-additional-attributes-test', WithAdditionalAttributes);
customElements.define('base-component-handlers-test', WithAttributeHandlers);
customElements.define('base-component-empty-attributes-test', WithNoAttributes);

afterEach(() => {
    handleText.mockClear();
});

describe('BaseComponent', () => {
    it('reads additional attributes when no attributes are observed', () => {
        expect(new WithoutObservedAttributes().getProps()).toEqual({ text: null });
    });

    it.each([undefined, 'text', ['text', 1]])(
        'throws when observed attributes are invalid: %s',
        (observed) => {
            expect(() => Reflect.apply(BaseComponent, undefined, [{ observed }])).toThrow(
                'Component must define observed as an array of strings',
            );
        },
    );

    it.each([null, 'as', ['as', 1]])(
        'throws when notObserved attributes are invalid: %s',
        (notObserved) => {
            expect(() =>
                Reflect.apply(BaseComponent, undefined, [{ observed: [], notObserved }]),
            ).toThrow('Component must define notObserved as an array of strings');
        },
    );

    it('exposes only the observed attributes to the browser', () => {
        expect(WithAdditionalAttributes.observedAttributes).toEqual(['text', 'size']);
    });

    it('captures independent copies of the attribute lists', () => {
        const observed = ['text'];
        const notObserved = ['as'];
        class Component extends BaseComponent({ observed, notObserved }) {
            protected attributeHandlers = new Map<string, T_AttributeChangeHandler>();
        }
        customElements.define('base-component-attribute-copies-test', Component);
        observed.push('size');
        notObserved.push('other');

        expect([Component.observedAttributes, new Component().getProps()]).toEqual([
            ['text'],
            { text: null, as: null },
        ]);
    });

    it('infers getProps keys from both attribute lists', () => {
        expectTypeOf<ReturnType<WithAdditionalAttributes['getProps']>>().toEqualTypeOf<{
            text: string | null;
            size: string | null;
            as: string | null;
        }>();
    });

    it('infers getProps keys when notObserved is omitted', () => {
        expectTypeOf<ReturnType<WithObservedAttributes['getProps']>>().toEqualTypeOf<{
            text: string | null;
            size: string | null;
        }>();
    });

    it('restricts callback names to observed attributes', () => {
        expectTypeOf<
            Parameters<WithAdditionalAttributes['attributeChangedCallback']>[0]
        >().toEqualTypeOf<'text' | 'size'>();
    });

    it('returns an empty object when both attribute lists are empty', () => {
        expect(new WithNoAttributes().getProps()).toEqual({});
    });

    it.each([null, 'text', ['text', 1]])(
        'throws when the internal allAttributes list is invalid: %s',
        (allAttributes) => {
            const element = new WithNoAttributes();
            Reflect.set(element, 'allAttributes', allAttributes);

            expect(() => element.getProps()).toThrow(
                'Component must define allAttributes as an array of strings',
            );
        },
    );

    it('returns current observed and additional attribute values', () => {
        const element = new WithAdditionalAttributes();
        element.setAttribute('text', 'Hello');
        element.setAttribute('as', 'span');
        element.setAttribute('other', 'ignored');

        expect(element.getProps()).toEqual({ text: 'Hello', size: null, as: 'span' });
    });

    it('reflects attribute removal on the next call', () => {
        const element = new WithObservedAttributes();
        element.setAttribute('text', 'Hello');
        element.removeAttribute('text');

        expect(element.getProps()).toEqual({ text: null, size: null });
    });

    it('calls a handler before a child exists', () => {
        const element = new WithAttributeHandlers();
        element.setAttribute('text', 'Hello');

        expect(handleText).toHaveBeenCalledWith('Hello', null);
    });

    it('passes the next and previous values to the matching handler', () => {
        const element = new WithAttributeHandlers();
        element.setAttribute('text', 'previous');
        const child = document.createElement('span');
        element.appendChild(child);
        element.setAttribute('text', 'next');

        expect(handleText).toHaveBeenLastCalledWith('next', 'previous');
    });

    it('passes null as the next value when an attribute is removed', () => {
        const element = new WithAttributeHandlers();
        element.setAttribute('text', 'previous');
        element.removeAttribute('text');

        expect(handleText).toHaveBeenLastCalledWith(null, 'previous');
    });

    it('ignores observed attributes without a handler', () => {
        const element = new WithAttributeHandlers();
        element.appendChild(document.createElement('span'));
        element.setAttribute('other', 'value');

        expect(handleText).not.toHaveBeenCalled();
    });

    it('ignores changes when a subclass supplies an empty handler map', () => {
        const element = new WithObservedAttributes();
        const child = document.createElement('span');
        element.appendChild(child);
        element.setAttribute('text', 'Hello');

        expect(child.textContent).toBe('');
    });
});
