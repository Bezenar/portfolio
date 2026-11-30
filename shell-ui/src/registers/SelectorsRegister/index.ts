import TypeGuard from '@portfolio/utilities/TypeGuard';

export type T_SingleArg = readonly [selector: string, properties: Record<string, string>];
export type T_Args = T_SingleArg | T_SingleArg[];

/**
 * @description Builds CSS in a style element created for each instance.
 * Selectors, property names, values and import URLs are inserted without escaping or validation.
 * This class does not modify DOM elements to match the selectors.
 * Identical selector and properties pairs, variable name and value pairs, and import
 * URLs are skipped within an instance. A repeated pair is skipped even if a later
 * rule changed the same selector or variable. A browser document with a head element
 * is required.
 *
 * @example
 * new SelectorsRegister().addSelectors('.card', { color: 'red' });
 *
 * @example
 * new SelectorsRegister()
 *     .registerImport('/fonts.css')
 *     .addCssVariable('--accent', 'red')
 *     .addSelectors(
 *         ['.card', { color: 'red' }],
 *         ['.title', { 'font-size': '16px' }],
 *     );
 */
export default class SelectorsRegister {
    private styleTag: HTMLStyleElement;
    private addedStyles: Set<string> = new Set();
    private addedCssVariables: Set<string> = new Set();
    private registeredImports: Set<string> = new Set();

    /**
     * @description Creates a style element and appends it to the document head.
     *
     * @example
     * new SelectorsRegister();
     */
    constructor() {
        this.styleTag = document.createElement('style');
        this.styleTag.type = 'text/css';
        document.head.appendChild(this.styleTag);

        return this;
    }

    /**
     * @description Appends CSS custom properties in a :root rule.
     * Names are inserted as provided and must include `--` to be CSS custom properties.
     * Previously added name and value pairs are skipped, regardless of call form.
     *
     * @param args - A name and value, or multiple name and value pairs.
     * @returns This instance for chaining.
     *
     * @example
     * new SelectorsRegister().addCssVariable('--accent', 'red');
     *
     * @example
     * new SelectorsRegister().addCssVariable(['--accent', 'red'], ['--spacing', '8px']);
     */
    public addCssVariable(
        ...args: [name: string, value: string] | [name: string, value: string][]
    ) {
        const variables = TypeGuard.isString(args[0]) ? [args] : args;
        const newVariables = variables.filter((variable) => {
            const key = JSON.stringify(variable);
            if (this.addedCssVariables.has(key)) return false;

            this.addedCssVariables.add(key);

            return true;
        });

        if (variables.length > 0 && newVariables.length === 0) return this;

        const declarations = newVariables.map(([name, value]) => `${name}: ${value}; `).join('');
        this.styleTag.textContent += `:root { ${declarations}}`;

        return this;
    }

    /**
     * @description Appends an @import rule unless the URL was already registered by this instance.
     * Call before other rules for valid CSS import ordering.
     *
     * @param url - The URL to insert into the import rule.
     * @returns This instance for chaining.
     *
     * @example
     * new SelectorsRegister().registerImport('/fonts.css');
     */
    public registerImport(url: string) {
        if (this.registeredImports.has(url)) return this;

        this.styleTag.textContent += `@import url('${url}');`;
        this.registeredImports.add(url);

        return this;
    }

    /**
     * @description Adds CSS rules for one or more selectors.
     *
     * @param args - A selector and its properties, or multiple selector and properties pairs.
     * @returns This instance for chaining.
     *
     * @example
     * new SelectorsRegister().addSelectors('.card', { color: 'red' });
     *
     * @example
     * new SelectorsRegister().addSelectors(['.card', { color: 'red' }], ['.title', { color: 'blue' }]);
     */
    public addSelectors(...args: T_Args) {
        this.createSelectors(...args);

        return this;
    }

    /**
     * @description Converts property entries into CSS declarations without
     * validating or transforming their names or values.
     *
     * @param properties - CSS property names and values.
     * @returns Space-separated declarations.
     *
     * @example
     * this.mapProperties({ color: 'red' }); // 'color: red;'
     */
    private mapProperties(properties: Record<string, string>): string {
        return Object.entries(properties)
            .map(([key, value]) => `${key}: ${value};`)
            .join(' ');
    }

    /**
     * @description Distinguishes a single selector tuple from a list of tuples by
     * checking whether its first entry is a string.
     *
     * @param args - The selector arguments to inspect.
     * @returns Whether the arguments represent a single selector.
     *
     * @example
     * this.isSingleArg(['.card', { color: 'red' }]); // true
     */
    private isSingleArg(args: T_Args): args is T_SingleArg {
        return TypeGuard.isString(args[0]);
    }

    /**
     * @description Appends one CSS rule unless the serialized selector and
     * properties pair has already been added to this instance.
     *
     * @param arg - A selector and its CSS properties.
     *
     * @example
     * this.createSingleSelector(['.card', { color: 'red' }]);
     */
    private createSingleSelector(arg: T_SingleArg): void {
        if (this.addedStyles.has(JSON.stringify(arg))) return;

        const [selector, properties] = arg;
        this.styleTag.textContent += `${selector} { ${this.mapProperties(properties)} }`;
        this.addedStyles.add(JSON.stringify(arg));
    }

    /**
     * @description Adds one or more CSS rules to this instance's style element.
     *
     * @param args - A selector and its properties, or multiple selector and properties pairs.
     *
     * @example
     * this.createSelectors('.card', { color: 'red' });
     *
     * @example
     * this.createSelectors(['.card', { color: 'red' }], ['.title', { color: 'blue' }]);
     */
    private createSelectors(...args: T_Args): void {
        if (this.isSingleArg(args)) {
            this.createSingleSelector(args);

            return;
        }

        args.forEach((arg) => {
            this.createSingleSelector(arg);
        });
    }
}
