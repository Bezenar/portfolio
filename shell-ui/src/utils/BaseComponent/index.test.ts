import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import BaseComponent from '@utils/BaseComponent';

const handleChange = vi.fn(
    (_name: 'text' | 'other', _previous: string | null, _next: string | null) => {},
);
const handleConnection = vi.fn();

class WithoutObservedAttributes extends BaseComponent({ observed: [], notObserved: ['text'] }) {
    attributeChangedCallback() {}

    connectedCallback() {}
}

class WithObservedAttributes extends BaseComponent({ observed: ['text', 'size'] }) {
    attributeChangedCallback() {}

    connectedCallback() {}
}

class WithAdditionalAttributes extends BaseComponent({
    observed: ['text', 'size'],
    notObserved: ['as'],
}) {
    attributeChangedCallback() {}

    connectedCallback() {}
}

class WithAttributeCallbacks extends BaseComponent({ observed: ['text', 'other'] }) {
    attributeChangedCallback(name: 'text' | 'other', previous: string | null, next: string | null) {
        handleChange(name, previous, next);
    }

    connectedCallback() {
        handleConnection();
    }
}

class WithNoAttributes extends BaseComponent({ observed: [] }) {
    attributeChangedCallback() {}

    connectedCallback() {}
}

customElements.define('base-component-no-observed-test', WithoutObservedAttributes);
customElements.define('base-component-attributes-test', WithObservedAttributes);
customElements.define('base-component-additional-attributes-test', WithAdditionalAttributes);
customElements.define('base-component-handlers-test', WithAttributeCallbacks);
customElements.define('base-component-empty-attributes-test', WithNoAttributes);

afterEach(() => {
    document.body.replaceChildren();
    handleChange.mockClear();
    handleConnection.mockClear();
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
            attributeChangedCallback() {}

            connectedCallback() {}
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
        const Component = BaseComponent({ observed: ['text', 'size'], notObserved: ['as'] });

        expectTypeOf<
            Parameters<InstanceType<typeof Component>['attributeChangedCallback']>[0]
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

    it('calls the subclass callback before a child exists', () => {
        const element = new WithAttributeCallbacks();
        element.setAttribute('text', 'Hello');

        expect(handleChange).toHaveBeenCalledWith('text', null, 'Hello');
    });

    it('passes the attribute name and previous and next values to the callback', () => {
        const element = new WithAttributeCallbacks();
        element.setAttribute('text', 'previous');
        const child = document.createElement('span');
        element.appendChild(child);
        element.setAttribute('text', 'next');

        expect(handleChange).toHaveBeenLastCalledWith('text', 'previous', 'next');
    });

    it('passes null as the next value when an attribute is removed', () => {
        const element = new WithAttributeCallbacks();
        element.setAttribute('text', 'previous');
        element.removeAttribute('text');

        expect(handleChange).toHaveBeenLastCalledWith('text', 'previous', null);
    });

    it('does not call the callback for unobserved attributes', () => {
        const element = new WithAttributeCallbacks();
        element.setAttribute('unknown', 'value');

        expect(handleChange).not.toHaveBeenCalled();
    });

    it('calls the subclass connected callback when attached', () => {
        const element = new WithAttributeCallbacks();
        document.body.appendChild(element);

        expect(handleConnection).toHaveBeenCalledOnce();
    });
});
