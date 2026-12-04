import { afterEach, describe, expect, it } from 'vitest';
import '../../../cmpRegistry';

afterEach(() => {
    document.body.replaceChildren();
});

describe('PillElement', () => {
    it.each([null, ''])('renders default classes with variant %s', (variant) => {
        const element = document.createElement('pill-element');
        if (variant !== null) element.setAttribute('variant', variant);
        document.body.appendChild(element);

        expect([...element.classList].sort()).toEqual([
            'ai-center',
            'flex',
            'gap-2',
            'pill',
            'pill-rounding--md',
            'pill-size--md',
        ]);
    });

    it('renders attributes and preserves child content', () => {
        const element = document.createElement('pill-element');
        element.setAttribute('size', 'lg');
        element.setAttribute('rounding', 'sm');
        element.setAttribute('variant', 'vue');
        element.textContent = 'Label';
        document.body.appendChild(element);

        expect([[...element.classList].sort(), element.textContent]).toEqual([
            [
                'ai-center',
                'flex',
                'gap-2',
                'pill',
                'pill--vue',
                'pill-rounding--sm',
                'pill-size--lg',
            ],
            'Label',
        ]);
    });

    it.each([
        ['size', 'lg', 'sm'],
        ['rounding', 'sm', 'lg'],
    ])('updates and resets the %s modifier', (name, first, second) => {
        const element = document.createElement('pill-element');
        document.body.appendChild(element);
        const snapshots: string[][] = [];
        const classes = () =>
            [...element.classList].filter((value) => value.startsWith(`pill-${name}--`));

        element.setAttribute(name, first);
        snapshots.push(classes());
        element.setAttribute(name, second);
        snapshots.push(classes());
        element.removeAttribute(name);
        snapshots.push(classes());

        expect(snapshots).toEqual([
            [`pill-${name}--${first}`],
            [`pill-${name}--${second}`],
            [`pill-${name}--md`],
        ]);
    });

    it('updates and removes the variant modifier', () => {
        const element = document.createElement('pill-element');
        document.body.appendChild(element);
        const snapshots: string[][] = [];
        const variants = () => [...element.classList].filter((value) => value.startsWith('pill--'));

        element.setAttribute('variant', 'vue');
        snapshots.push(variants());
        element.setAttribute('variant', 'react');
        snapshots.push(variants());
        element.removeAttribute('variant');
        snapshots.push(variants());

        expect(snapshots).toEqual([['pill--vue'], ['pill--react'], []]);
    });
});
