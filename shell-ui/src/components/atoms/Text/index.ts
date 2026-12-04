import BaseComponent from '@utils/BaseComponent';

const OBSERVED_ATTRIBUTES = ['text', 'size', 'variant', 'bold'] as const;
const NOT_OBSERVED = ['as'] as const;

export default class TextElement extends BaseComponent({
    observed: OBSERVED_ATTRIBUTES,
    notObserved: NOT_OBSERVED,
}) {
    attributeChangedCallback(
        name: (typeof OBSERVED_ATTRIBUTES)[number],
        previous: string | null,
        next: string | null,
    ) {
        const element = this.firstElementChild;

        if (!element) return;

        switch (name) {
            case 'text': {
                element.textContent = next;

                break;
            }
            case 'size': {
                element.classList.remove(`text--${previous ?? 'md'}`);
                element.classList.add(`text--${next ?? 'md'}`);

                break;
            }
            case 'variant': {
                element.classList.remove(`text--${previous ?? 'primary'}`);
                element.classList.add(`text--${next ?? 'primary'}`);

                break;
            }
            case 'bold': {
                element.classList.remove(`text--${previous === 'true' ? 'bold' : 'regular'}`);
                element.classList.add(`text--${next === 'true' ? 'bold' : 'regular'}`);

                break;
            }
        }
    }

    connectedCallback() {
        const { as, text, size, variant, bold } = this.getProps();

        const element = document.createElement(as ?? 'p');
        element.textContent = text ?? '';

        element.classList.add(
            `text--${size ?? 'md'}`,
            `text--${variant ?? 'primary'}`,
            `text--${bold === 'true' ? 'bold' : 'regular'}`,
        );

        this.innerHTML = '';
        this.appendChild(element);
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'text-element': TextElement;
    }
}
