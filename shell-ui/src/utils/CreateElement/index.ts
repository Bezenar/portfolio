import TypeGuard from '@portfolio/utilities/TypeGuard';

type T_Attributes = [name: string, value: string] | [Record<string, string>];
type T_ClassNames = string | string[] | Record<string, boolean>;
type T_ContentItem = Node | string | CreateElement<string>;
type T_Content = T_ContentItem | T_ContentItem[];
type T_Element<Tag extends string> = Tag extends keyof HTMLElementTagNameMap
    ? HTMLElementTagNameMap[Tag]
    : HTMLElement;

/**
 * @description Builds an HTML element, preserving the type of known tag names.
 * Custom elements must be registered before creation to match their declared type.
 */
export default class CreateElement<Tag extends string> {
    private element: T_Element<Tag>;

    constructor(tagName: Tag) {
        this.element = document.createElement(tagName) as T_Element<Tag>;

        return this;
    }

    public setAttribute(...args: T_Attributes) {
        if (args.length === 2) {
            this.element.setAttribute(args[0], args[1]);
        } else {
            for (const [name, value] of Object.entries(args[0])) {
                this.element.setAttribute(name, value);
            }
        }

        return this;
    }

    public setClassNames(...classNames: T_ClassNames[]) {
        for (const className of classNames) {
            if (TypeGuard.isString(className)) {
                this.element.classList.add(className);
            } else if (TypeGuard.isArray(className)) {
                this.element.classList.add(...className);
            } else {
                for (const [name, value] of Object.entries(className)) {
                    if (value) this.element.classList.add(name);
                }
            }
        }

        return this;
    }

    /**
     * @description Appends nodes, text, or elements produced by CreateElement.
     * @param content - One item or an array of items to append.
     * @returns This instance for chaining.
     */
    public content(content: T_Content) {
        const items = TypeGuard.isArray(content) ? content : [content];
        for (const item of items) {
            const node = item instanceof CreateElement ? item.elementNode : item;
            if (TypeGuard.isString(node)) {
                this.element.append(node);
            } else {
                this.element.appendChild(node);
            }
        }

        return this;
    }

    public get elementNode() {
        return this.element;
    }
}
