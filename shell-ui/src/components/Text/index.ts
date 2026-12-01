import type { T_AttributeChangeHandler } from '../../types';
import BaseComponent from '../../utils/BaseComponent';
import ModifierUtils from '../../utils/ModifierUtils';

const OBSERVED_ATTRIBUTES = ['text', 'size', 'variant', 'bold'] as const;
const notObserved = ['as'] as const;

export default class TextElement extends BaseComponent({
    observed: OBSERVED_ATTRIBUTES,
    notObserved: notObserved,
}) {
    private modifierUtils: ModifierUtils | undefined;

    protected attributeHandlers = new Map<
        (typeof OBSERVED_ATTRIBUTES)[number],
        T_AttributeChangeHandler
    >([
        [
            'text',
            (next) => {
                if (this.firstElementChild) this.firstElementChild.textContent = next;
            },
        ],
        [
            'size',
            (next, previous) => {
                this.modifierUtils?.updateModifierClass(
                    `text--${next ?? 'md'}`,
                    `text--${previous ?? 'md'}`,
                );
            },
        ],
        [
            'variant',
            (next, previous) => {
                this.modifierUtils?.updateModifierClass(
                    `text--${next ?? 'primary'}`,
                    `text--${previous ?? 'primary'}`,
                );
            },
        ],
        [
            'bold',
            (next) => {
                this.modifierUtils?.updateBooleanClasses(
                    next === 'true',
                    'text--bold',
                    'text--regular',
                );
            },
        ],
    ]);

    connectedCallback() {
        const { as, text, size, variant, bold } = this.getProps();

        const element = document.createElement(as ?? 'p');
        element.textContent = text ?? '';

        this.modifierUtils = new ModifierUtils(element);
        this.modifierUtils.updateModifierClass(`text--${size ?? 'md'}`);
        this.modifierUtils.updateModifierClass(`text--${variant ?? 'primary'}`);
        this.modifierUtils.updateBooleanClasses(bold === 'true', 'text--bold', 'text--regular');

        this.innerHTML = '';
        this.appendChild(element);
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'text-element': TextElement;
    }
}
