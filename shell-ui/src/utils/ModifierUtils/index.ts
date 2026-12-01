/**
 * @description Updates attribute-based and boolean modifier classes on DOM elements.
 *
 * @example
 * new ModifierUtils(element).updateModifierClass('text--lg', 'text--md');
 */
export default class ModifierUtils {
    private element: Element;

    constructor(element: Element) {
        this.element = element;
    }

    /**
     * @description Adds a modifier class and optionally removes the previous class.
     *
     * @param next - The class to add.
     * @param previous - The class to remove, if any.
     *
     * @example
     * new ModifierUtils(element).updateModifierClass('text--lg', 'text--md');
     */
    updateModifierClass(next: string, previous?: string): void {
        if (previous) this.element.classList.remove(previous);

        this.element.classList.add(next);
    }

    /**
     * @description Selects one of two mutually exclusive classes.
     *
     * @param enabled - Whether to use the first class.
     * @param enabledClass - The class to use when enabled.
     * @param disabledClass - The class to use when disabled.
     *
     * @example
     * new ModifierUtils(element).updateBooleanClasses(true, 'text--bold', 'text--regular');
     */
    updateBooleanClasses(enabled: boolean, enabledClass: string, disabledClass: string): void {
        this.element.classList.toggle(enabledClass, enabled);
        this.element.classList.toggle(disabledClass, !enabled);
    }
}
