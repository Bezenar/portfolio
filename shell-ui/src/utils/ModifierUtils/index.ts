/**
 * @description Updates attribute-based and boolean modifier classes on DOM elements.
 *
 * @example
 * new ModifierUtils().updateModifierClass(element, 'text--', 'md', 'lg', 'md');
 */
export default class ModifierUtils {
    /**
     * @description Replaces an attribute-based modifier class, using a fallback for missing values.
     *
     * @param element - The element whose classes should be updated.
     * @param prefix - The shared class name prefix.
     * @param previous - The previous attribute value.
     * @param next - The new attribute value.
     * @param fallback - The modifier used when an attribute value is null.
     *
     * @example
     * new ModifierUtils().updateModifierClass(element, 'text--', 'md', 'lg', 'md');
     */
    updateModifierClass(
        element: Element,
        prefix: string,
        previous: string | null,
        next: string | null,
        fallback: string,
    ): void {
        element.classList.remove(`${prefix}${previous ?? fallback}`);
        element.classList.add(`${prefix}${next ?? fallback}`);
    }

    /**
     * @description Selects one of two mutually exclusive classes.
     *
     * @param element - The element whose classes should be updated.
     * @param enabled - Whether to use the first class.
     * @param enabledClass - The class to use when enabled.
     * @param disabledClass - The class to use when disabled.
     *
     * @example
     * new ModifierUtils().updateBooleanClasses(element, true, 'text--bold', 'text--regular');
     */
    updateBooleanClasses(
        element: Element,
        enabled: boolean,
        enabledClass: string,
        disabledClass: string,
    ): void {
        element.classList.toggle(enabledClass, enabled);
        element.classList.toggle(disabledClass, !enabled);
    }
}
