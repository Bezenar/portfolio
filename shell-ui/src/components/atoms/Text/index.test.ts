import { afterEach, describe, expect, it } from 'vitest';
import TextElement from '@atoms/Text';
import type { T_AttributeChangeHandler } from '../../../types';
import BaseComponent from '@utils/BaseComponent';

const attributes = ['text', 'size'] as const;

class WithObservedAttributes extends BaseComponent({ observed: attributes }) {
    changes: Array<[string, string | null, string | null]> = [];

    protected attributeHandlers: ReadonlyMap<
        (typeof attributes)[number],
        T_AttributeChangeHandler
    > = new Map();

    attributeChangedCallback(name: string, previous: string | null, next: string | null) {
        this.changes.push([name, previous, next]);
    }
}

customElements.define('component-attributes-test', WithObservedAttributes);
customElements.define('component-text-test', TextElement);

afterEach(() => {
    document.body.replaceChildren();
});

describe('TextElement', () => {
    it('returns current observed attribute values and null for missing attributes', () => {
        const element = new WithObservedAttributes();
        element.setAttribute('text', 'Hello');
        element.setAttribute('other', 'ignored');

        expect(element.getProps()).toEqual({ text: 'Hello', size: null });
    });

    it('reflects attribute removal on the next call', () => {
        const element = new WithObservedAttributes();
        element.setAttribute('text', 'Hello');
        element.removeAttribute('text');

        expect(element.getProps()).toEqual({ text: null, size: null });
    });

    it.each(['text', 'size'])('observes changes to %s', (name) => {
        const element = new WithObservedAttributes();
        element.setAttribute(name, 'value');

        expect(element.changes).toEqual([[name, null, 'value']]);
    });

    it('does not observe attributes outside the list', () => {
        const element = new WithObservedAttributes();
        element.setAttribute('other', 'value');

        expect(element.changes).toEqual([]);
    });

    it('renders TextElement using attributes set before connection', () => {
        const element = new TextElement();
        element.setAttribute('text', 'Hello');
        element.setAttribute('size', 'md');
        element.setAttribute('variant', 'primary');
        element.setAttribute('bold', 'false');
        document.body.appendChild(element);

        expect(element.textContent).toBe('Hello');
    });

    it('uses the unobserved as attribute when rendering', () => {
        const element = new TextElement();
        element.setAttribute('as', 'span');
        document.body.appendChild(element);

        expect(element.firstElementChild?.localName).toBe('span');
    });

    it('renders a paragraph when as is absent', () => {
        const element = new TextElement();
        document.body.appendChild(element);

        expect(element.firstElementChild?.localName).toBe('p');
    });

    it.each(['span', null])('reads the unobserved as attribute: %s', (value) => {
        const element = new TextElement();
        if (value !== null) element.setAttribute('as', value);

        expect(element.getProps().as).toBe(value);
    });

    it('does not rerender when the unobserved as attribute changes', () => {
        const element = new TextElement();
        element.setAttribute('as', 'p');
        document.body.appendChild(element);
        element.setAttribute('as', 'span');

        expect(element.firstElementChild?.localName).toBe('p');
    });

    it('updates TextElement when an observed attribute changes after connection', () => {
        const element = new TextElement();
        document.body.appendChild(element);
        element.setAttribute('text', 'Updated');

        expect(element.textContent).toBe('Updated');
    });

    it('initializes the default text classes when attributes are absent', () => {
        const element = new TextElement();
        document.body.appendChild(element);

        expect([...element.firstElementChild!.classList].sort()).toEqual([
            'text--md',
            'text--primary',
            'text--regular',
        ]);
    });

    it('initializes classes from attributes set before connection', () => {
        const element = new TextElement();
        element.setAttribute('size', 'lg');
        element.setAttribute('variant', 'secondary');
        element.setAttribute('bold', 'true');
        document.body.appendChild(element);

        expect([...element.firstElementChild!.classList].sort()).toEqual([
            'text--bold',
            'text--lg',
            'text--secondary',
        ]);
    });

    it.each([
        ['size', 'xl', 'lg', 'md'],
        ['variant', 'secondary', 'primary', 'primary'],
    ])('updates and resets the %s modifier', (name, first, second, fallback) => {
        const element = new TextElement();
        document.body.appendChild(element);
        const child = element.firstElementChild!;
        const candidates = new Set([first, second, fallback].map((value) => `text--${value}`));
        const snapshots: string[][] = [];

        element.setAttribute(name, first);
        snapshots.push([...child.classList].filter((value) => candidates.has(value)));
        element.setAttribute(name, second);
        snapshots.push([...child.classList].filter((value) => candidates.has(value)));
        element.removeAttribute(name);
        snapshots.push([...child.classList].filter((value) => candidates.has(value)));

        expect(snapshots).toEqual([[`text--${first}`], [`text--${second}`], [`text--${fallback}`]]);
    });

    it('switches bold and regular classes as the attribute changes', () => {
        const element = new TextElement();
        document.body.appendChild(element);
        const child = element.firstElementChild!;
        const snapshots: string[][] = [];
        const weightClasses = () =>
            [...child.classList].filter(
                (value) => value === 'text--bold' || value === 'text--regular',
            );

        element.setAttribute('bold', 'true');
        snapshots.push(weightClasses());
        element.setAttribute('bold', 'false');
        snapshots.push(weightClasses());
        element.removeAttribute('bold');
        snapshots.push(weightClasses());

        expect(snapshots).toEqual([['text--bold'], ['text--regular'], ['text--regular']]);
    });

    it('updates the newly rendered element after reconnection', () => {
        const element = new TextElement();
        document.body.appendChild(element);
        element.remove();
        document.body.appendChild(element);
        element.setAttribute('size', 'lg');

        expect(element.firstElementChild?.classList.contains('text--lg')).toBe(true);
    });

    it('clears the rendered text when the text attribute is removed', () => {
        const element = new TextElement();
        element.setAttribute('text', 'Hello');
        document.body.appendChild(element);
        element.removeAttribute('text');

        expect(element.textContent).toBe('');
    });
});
