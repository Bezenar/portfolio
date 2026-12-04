import { afterEach, describe, expect, it } from 'vitest';
import '../../../cmpRegistry';

afterEach(() => {
    document.body.replaceChildren();
});

describe('ColoredDotElement', () => {
    it.each([null, ''])('renders defaults without a color modifier when color is %s', (color) => {
        const element = document.createElement('colored-dot');
        if (color !== null) element.setAttribute('color', color);
        document.body.appendChild(element);

        expect([[...element.classList], element.style.width, element.style.height]).toEqual([
            ['colored-dot'],
            '10px',
            '10px',
        ]);
    });

    it('renders attributes set before connection', () => {
        const element = document.createElement('colored-dot');
        element.setAttribute('color', 'vue');
        element.setAttribute('width', '12px');
        element.setAttribute('height', '14px');
        document.body.appendChild(element);

        expect([[...element.classList].sort(), element.style.width, element.style.height]).toEqual([
            ['colored-dot', 'colored-dot--vue'],
            '12px',
            '14px',
        ]);
    });

    it('updates and removes the color modifier', () => {
        const element = document.createElement('colored-dot');
        document.body.appendChild(element);
        const snapshots: string[][] = [];
        const colors = () =>
            [...element.classList].filter((value) => value.startsWith('colored-dot--'));

        element.setAttribute('color', 'vue');
        snapshots.push(colors());
        element.setAttribute('color', 'react');
        snapshots.push(colors());
        element.removeAttribute('color');
        snapshots.push(colors());

        expect(snapshots).toEqual([['colored-dot--vue'], ['colored-dot--react'], []]);
    });

    it.each(['width', 'height'] as const)('updates and resets %s', (name) => {
        const element = document.createElement('colored-dot');
        document.body.appendChild(element);

        element.setAttribute(name, '20px');
        const updated = element.style[name];
        element.removeAttribute(name);

        expect([updated, element.style[name]]).toEqual(['20px', '10px']);
    });
});
