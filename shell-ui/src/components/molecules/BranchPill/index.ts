import BaseComponent from '@utils/BaseComponent';
import CreateElement from '@utils/CreateElement';

const OBSERVED_ATTRIBUTES = ['variant', 'text'] as const;

/**
 * @description Displays a pill containing a colored dot and text.
 * The variant controls both the pill and dot colors; text supplies the label.
 *
 * @example
 * <branch-pill variant="vue" text="Feature"></branch-pill>
 */
export default class BranchPillElement extends BaseComponent({ observed: OBSERVED_ATTRIBUTES }) {
    refs = new Map<string, HTMLElement>();

    attributeChangedCallback(
        name: (typeof OBSERVED_ATTRIBUTES)[number],
        _prev: string | null,
        next: string | null,
    ) {
        switch (name) {
            case 'variant': {
                this.refs.get('pill')?.setAttribute('variant', next ?? '');
                this.refs.get('colored-dot')?.setAttribute('color', next ?? '');

                break;
            }
            case 'text': {
                this.refs.get('text-element')?.setAttribute('text', next ?? '');

                break;
            }
        }
    }

    connectedCallback() {
        if (this.refs.get('pill')?.parentElement === this) return;

        const { variant, text } = this.getProps();

        const pill = new CreateElement('pill-element')
            .setProp({
                size: 'lg',
                rounding: 'md',
                variant: variant ?? '',
            })
            .ref((el) => this.refs.set('pill', el))
            .content([
                new CreateElement('colored-dot')
                    .setProp({
                        color: variant ?? '',
                    })
                    .ref((el) => this.refs.set('colored-dot', el)),
                new CreateElement('text-element')
                    .setProp({
                        text: text ?? '',
                    })
                    .ref((el) => this.refs.set('text-element', el)),
            ]);

        this.appendChild(pill.elementNode);
    }
}
