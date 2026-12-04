import { afterEach, describe, expect, it } from 'vitest';
import '../../../cmpRegistry';

afterEach(() => {
    document.body.replaceChildren();
});

describe('BranchPillElement', () => {
    it('renders its initial variant and text in child components', () => {
        const element = document.createElement('branch-pill');
        element.setAttribute('variant', 'vue');
        element.setAttribute('text', 'Feature');
        document.body.appendChild(element);

        expect([
            element.querySelector('pill-element')?.classList.contains('pill--vue'),
            element.querySelector('colored-dot')?.classList.contains('colored-dot--vue'),
            element.querySelector('text-element')?.textContent,
        ]).toEqual([true, true, 'Feature']);
    });

    it('renders without a variant or text', () => {
        const element = document.createElement('branch-pill');
        document.body.appendChild(element);

        expect([
            [...element.querySelector('pill-element')!.classList].filter((value) =>
                value.startsWith('pill--'),
            ),
            [...element.querySelector('colored-dot')!.classList].filter((value) =>
                value.startsWith('colored-dot--'),
            ),
            element.querySelector('text-element')?.textContent,
        ]).toEqual([[], [], '']);
    });

    it('updates and removes the variant in both child components', () => {
        const element = document.createElement('branch-pill');
        element.setAttribute('variant', 'vue');
        document.body.appendChild(element);

        const pill = element.querySelector('pill-element')!;
        const dot = element.querySelector('colored-dot')!;
        const variants = () => [
            [...pill.classList].filter((value) => value.startsWith('pill--')),
            [...dot.classList].filter((value) => value.startsWith('colored-dot--')),
        ];
        element.setAttribute('variant', 'react');
        const updated = variants();
        element.removeAttribute('variant');

        expect([updated, variants()]).toEqual([
            [['pill--react'], ['colored-dot--react']],
            [[], []],
        ]);
    });

    it('updates and clears the rendered text', () => {
        const element = document.createElement('branch-pill');
        document.body.appendChild(element);
        element.setAttribute('text', 'New label');
        const updated = element.textContent;
        element.removeAttribute('text');

        expect([updated, element.textContent]).toEqual(['New label', '']);
    });

    it('preserves its updated children after reconnection', () => {
        const element = document.createElement('branch-pill');
        document.body.appendChild(element);
        const pill = element.querySelector('pill-element');
        element.remove();
        element.setAttribute('text', 'Updated');
        element.setAttribute('variant', 'vue');
        document.body.appendChild(element);

        expect([
            element.querySelectorAll('pill-element').length,
            element.querySelector('pill-element'),
            element.querySelector('colored-dot')?.classList.contains('colored-dot--vue'),
            element.textContent,
        ]).toEqual([1, pill, true, 'Updated']);
    });
});
