import BaseComponent from '@utils/BaseComponent';
import SelectorsRegister, { type T_SingleArg } from '@registers/SelectorsRegister';
import { BRANDED_COLORS_NAMES } from '@constants';

new SelectorsRegister().addSelectors(
    [
        '.colored-dot',
        {
            'border-radius': '50%',
            display: 'inline-block',
            'background-color': 'var(--background-color-secondary)',
        },
    ],
    ...BRANDED_COLORS_NAMES.map<T_SingleArg>((color) => [
        `.colored-dot.colored-dot--${color}`,
        { 'background-color': `var(--brand-color-${color})` },
    ]),
);

const OBSERVED_ATTRIBUTES = ['color', 'width', 'height'] as const;

/**
 * @description Displays a colored dot with configurable width and height.
 * Dimensions default to `10px`; an absent or empty color adds no color class.
 *
 * @example
 * <colored-dot color="vue" width="12px" height="12px"></colored-dot>
 */
export default class ColoredDotElement extends BaseComponent({
    observed: OBSERVED_ATTRIBUTES,
}) {
    attributeChangedCallback(
        name: (typeof OBSERVED_ATTRIBUTES)[number],
        previous: string | null,
        next: string | null,
    ): void {
        switch (name) {
            case 'color': {
                if (previous) this.classList.remove(`colored-dot--${previous}`);
                if (next) this.classList.add(`colored-dot--${next}`);

                break;
            }
            case 'width': {
                this.style.width = next ?? '10px';

                break;
            }
            case 'height': {
                this.style.height = next ?? '10px';

                break;
            }
        }
    }

    connectedCallback() {
        const { color, width, height } = this.getProps();

        this.classList.add('colored-dot');

        if (color) this.classList.add(`colored-dot--${color}`);

        this.style.width = width ?? '10px';
        this.style.height = height ?? '10px';
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'colored-dot': ColoredDotElement;
    }
}
