import type { T_AttributeChangeHandler } from '../../types';
import BaseComponent from '../../utils/BaseComponent';

const OBSERVED_ATTRIBUTES = ['text', 'size', 'variant', 'bold'] as const;
const notObserved = ['as'] as const;

export default class TextElement extends BaseComponent({
    observed: OBSERVED_ATTRIBUTES,
    notObserved: notObserved,
}) {
    protected attributeHandlers = new Map<
        (typeof OBSERVED_ATTRIBUTES)[number],
        T_AttributeChangeHandler
    >([
        [
            'text',
            (element, _previous, next) => {
                if (element.firstElementChild) element.firstElementChild.textContent = next ?? '';
            },
        ],
        [
            'size',
            (element, previous, next) => {
                if (element.firstElementChild)
                    this.modifierUtils.updateModifierClass(
                        element.firstElementChild,
                        'text--',
                        previous,
                        next,
                        'md',
                    );
            },
        ],
        [
            'variant',
            (element, previous, next) => {
                if (element.firstElementChild)
                    this.modifierUtils.updateModifierClass(
                        element.firstElementChild,
                        'text--',
                        previous,
                        next,
                        'primary',
                    );
            },
        ],
        [
            'bold',
            (_element, _previous, next) => {
                if (_element.firstElementChild)
                    this.modifierUtils.updateBooleanClasses(
                        _element.firstElementChild,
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
        this.modifierUtils.updateModifierClass(element, 'text--', null, size ?? 'md', 'md');
        this.modifierUtils.updateModifierClass(
            element,
            'text--',
            null,
            variant ?? 'primary',
            'primary',
        );
        this.modifierUtils.updateBooleanClasses(
            element,
            bold === 'true',
            'text--bold',
            'text--regular',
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
