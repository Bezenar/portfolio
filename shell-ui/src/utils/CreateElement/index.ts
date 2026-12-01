import TypeGuard from '@portfolio/utilities/TypeGuard';

type T_Attributes = [name: string, value: string] | [Record<string, string>];
type T_ClassNames = string | string[] | Record<string, boolean>;
type T_ContentItem = Node | string | CreateElement<string>;
type T_Content = T_ContentItem | T_ContentItem[];
type T_Element<Tag extends string> = Tag extends keyof HTMLElementTagNameMap
    ? HTMLElementTagNameMap[Tag]
    : HTMLElement;
type T_EventKey<T> = {
    [K in keyof T]-?: K extends `on${string}`
        ? NonNullable<T[K]> extends (...args: never[]) => unknown
            ? K
            : never
        : never;
}[keyof T];
type T_EventHandlerArgs<Tag extends string, K extends T_EventKey<T_Element<Tag>>> =
    | [name: K, T_Element<Tag>[K]]
    | [{ [P in T_EventKey<T_Element<Tag>>]?: T_Element<Tag>[P] }];

/**
 * @description Builds an HTML element, preserving the type of known tag names.
 * Custom elements must be registered before creation to match their declared type.
 */
export default class CreateElement<Tag extends string> {
    private element: T_Element<Tag>;

    /**
     * @description Creates an element with the given tag name.
     * @param tagName - The HTML or registered custom element tag name.
     */
    constructor(tagName: Tag) {
        this.element = document.createElement(tagName) as T_Element<Tag>;

        return this;
    }

    /**
     * @description Sets one attribute or several attributes from a record.
     * This sets HTML attributes, not DOM properties.
     *
     * @param args - An attribute name and value, or a record of names and values.
     * @returns This instance for chaining.
     *
     * @example
     * new CreateElement('button').setProp({ type: 'button', title: 'Submit' });
     */
    public setProp(...args: T_Attributes) {
        if (args.length === 2) {
            this.element.setAttribute(args[0], args[1]);
        } else {
            for (const [name, value] of Object.entries(args[0])) {
                this.element.setAttribute(name, value);
            }
        }

        return this;
    }

    /**
     * @description Adds class names supplied as strings, arrays, or boolean records.
     * False entries do not remove classes that are already present.
     *
     * @param classNames - Class names or conditionally enabled class names.
     * @returns This instance for chaining.
     *
     * @example
     * new CreateElement('div').setClassNames('card', ['wide'], { active: true });
     */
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

    /**
     * @description Assigns one or more `on...` event handler properties.
     * Reassigning a property replaces its handler; `null` removes it.
     *
     * @param args - An event property and handler, or a record of event handlers.
     * @returns This instance for chaining.
     *
     * @example
     * new CreateElement('button').setEvent('onclick', () => console.log('Clicked'));
     */
    public setEvent<K extends T_EventKey<T_Element<Tag>>>(...args: T_EventHandlerArgs<Tag, K>) {
        if (args.length === 2) {
            const [name, handler] = args;
            this.element[name] = handler;
        } else {
            // Object.entries loses the relationship between each key and its handler type.
            for (const [eventName, eventHandler] of Object.entries<unknown>(args[0])) {
                this.element[eventName as K] = eventHandler as T_Element<Tag>[K];
            }
        }

        return this;
    }

    /**
     * @description Immediately passes the created element to a callback.
     *
     * @param cb - Callback receiving the element.
     * @returns This instance for chaining.
     *
     * @example
     * new CreateElement('input').ref((element) => element.focus());
     */
    public ref(cb: (element: T_Element<Tag>) => void) {
        cb(this.elementNode);

        return this;
    }

    /** @description Returns the created element. */
    public get elementNode() {
        return this.element;
    }
}
