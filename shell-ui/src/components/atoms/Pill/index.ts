import BaseComponent from '@utils/BaseComponent';
import SelectorsRegister, { type T_SingleArg } from '@registers/SelectorsRegister';
import { BRANDED_COLORS_NAMES } from '@constants';

new SelectorsRegister().addSelectors(
    [
        '.pill',
        {
            width: 'fit-content',
            'border-style': 'solid',
            'border-width': '1px',
            'border-color': 'var(--border-color-primary)',
        },
    ],
    ['.pill.pill-rounding--sm', { 'border-radius': '4px' }],
    ['.pill.pill-rounding--md', { 'border-radius': '12px' }],
    ['.pill.pill-size--sm', { 'font-size': 'var(--font-size-xxs)', padding: '0 12px' }],
    ['.pill.pill-size--md', { 'font-size': 'var(--font-size-xs)', padding: '2px 8px' }],
    ['.pill.pill-size--lg', { 'font-size': 'var(--font-size-xs)', padding: '4px 12px' }],
    ...BRANDED_COLORS_NAMES.map<T_SingleArg>((color) => [
        `.pill.pill--${color}`,
        { 'border-color': `var(--brand-color-${color})` },
    ]),
);

const OBSERVED_ATTRIBUTES = ['size', 'rounding', 'variant'] as const;

/**
 * @description Displays content with size, rounding, and optional color-variant classes.
 * Size and rounding default to `md`; removing a variant removes its class.
 *
 * @example
 * <pill-element size="lg" rounding="md" variant="vue">Label</pill-element>
 */
export default class PillElement extends BaseComponent({ observed: OBSERVED_ATTRIBUTES }) {
    attributeChangedCallback(
        name: (typeof OBSERVED_ATTRIBUTES)[number],
        previous: string | null,
        next: string | null,
    ): void {
        switch (name) {
            case 'size': {
                this.classList.remove(`pill-size--${previous ?? 'md'}`);
                this.classList.add(`pill-size--${next ?? 'md'}`);

                break;
            }
            case 'rounding': {
                this.classList.remove(`pill-rounding--${previous ?? 'md'}`);
                this.classList.add(`pill-rounding--${next ?? 'md'}`);

                break;
            }
            case 'variant': {
                if (previous) this.classList.remove(`pill--${previous}`);
                if (next) this.classList.add(`pill--${next}`);

                break;
            }
        }
    }

    connectedCallback() {
        const { size, rounding, variant } = this.getProps();

        this.classList.add(
            'pill',
            'flex',
            'ai-center',
            'gap-2',
            `pill-size--${size ?? 'md'}`,
            `pill-rounding--${rounding ?? 'md'}`,
        );

        if (variant) this.classList.add(`pill--${variant}`);
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'pill-element': PillElement;
    }
}
