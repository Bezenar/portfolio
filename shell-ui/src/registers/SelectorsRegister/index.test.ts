import { afterEach, describe, expect, it } from 'vitest';
import SelectorsRegister from '@registers/SelectorsRegister';

afterEach(() => {
    document.head.querySelectorAll('style').forEach((style) => style.remove());
    document.body.replaceChildren();
});

describe('SelectorsRegister', () => {
    describe('style element', () => {
        it('creates a style element in the document head', () => {
            new SelectorsRegister();

            expect(document.head.querySelectorAll('style')).toHaveLength(1);
        });

        it('creates a separate style element for each instance', () => {
            new SelectorsRegister();
            new SelectorsRegister();

            expect(document.head.querySelectorAll('style')).toHaveLength(2);
        });
    });

    describe('addCssVariable', () => {
        it('uses the supplied name for a single variable', () => {
            new SelectorsRegister().addCssVariable('--accent', 'red');

            expect(document.head.querySelector('style')?.textContent).toBe(
                ':root { --accent: red; }',
            );
        });

        it('does not add a prefix to a single name', () => {
            new SelectorsRegister().addCssVariable('accent', 'red');

            expect(document.head.querySelector('style')?.textContent).toBe(
                ':root { accent: red; }',
            );
        });

        it('uses the supplied names for multiple variables', () => {
            new SelectorsRegister().addCssVariable(['--accent', 'red'], ['--spacing', '8px']);

            expect(document.head.querySelector('style')?.textContent).toBe(
                ':root { --accent: red; --spacing: 8px; }',
            );
        });

        it('adds an empty root rule when no variables are provided', () => {
            new SelectorsRegister().addCssVariable();

            expect(document.head.querySelector('style')?.textContent).toBe(':root { }');
        });

        it.each([
            [
                'single then multiple',
                (styles: SelectorsRegister) =>
                    styles.addCssVariable('--accent', 'red').addCssVariable(['--accent', 'red']),
            ],
            [
                'multiple then single',
                (styles: SelectorsRegister) =>
                    styles.addCssVariable(['--accent', 'red']).addCssVariable('--accent', 'red'),
            ],
        ])('skips repeated pairs across call forms: %s', (_name, invoke) => {
            invoke(new SelectorsRegister());

            expect(document.head.querySelector('style')?.textContent).toBe(
                ':root { --accent: red; }',
            );
        });

        it('adds only new pairs from a batch, including duplicates within the batch', () => {
            new SelectorsRegister()
                .addCssVariable('--accent', 'red')
                .addCssVariable(
                    ['--accent', 'red'],
                    ['--spacing', '8px'],
                    ['--spacing', '8px'],
                    ['--border', '1px'],
                );

            expect(document.head.querySelector('style')?.textContent).toBe(
                ':root { --accent: red; }:root { --spacing: 8px; --border: 1px; }',
            );
        });

        it('skips a previously added pair even after the variable value changes', () => {
            new SelectorsRegister()
                .addCssVariable('--accent', 'red')
                .addCssVariable('--accent', 'blue')
                .addCssVariable('--accent', 'red');

            expect(document.head.querySelector('style')?.textContent).toBe(
                ':root { --accent: red; }:root { --accent: blue; }',
            );
        });

        it('caches variables independently across instances', () => {
            new SelectorsRegister().addCssVariable('--accent', 'red');
            new SelectorsRegister().addCssVariable('--accent', 'red');

            expect(
                [...document.head.querySelectorAll('style')].map((style) => style.textContent),
            ).toEqual([':root { --accent: red; }', ':root { --accent: red; }']);
        });
    });

    describe('registerImport', () => {
        it('appends an import rule with the provided URL', () => {
            new SelectorsRegister().registerImport('/fonts.css');

            expect(document.head.querySelector('style')?.textContent).toBe(
                "@import url('/fonts.css');",
            );
        });

        it('skips repeated URLs while retaining distinct imports', () => {
            new SelectorsRegister()
                .registerImport('/fonts.css')
                .registerImport('/other.css')
                .registerImport('/fonts.css');

            expect(document.head.querySelector('style')?.textContent).toBe(
                "@import url('/fonts.css');@import url('/other.css');",
            );
        });

        it('caches imports independently across instances', () => {
            new SelectorsRegister().registerImport('/fonts.css');
            new SelectorsRegister().registerImport('/fonts.css');

            expect(
                [...document.head.querySelectorAll('style')].map((style) => style.textContent),
            ).toEqual(["@import url('/fonts.css');", "@import url('/fonts.css');"]);
        });
    });

    describe('addSelectors', () => {
        it('applies a single selector with multiple properties', () => {
            new SelectorsRegister().addSelectors('.card', {
                color: 'red',
                'background-color': 'blue',
            });

            expect(document.head.querySelector('style')?.textContent).toBe(
                '.card { color: red; background-color: blue; }',
            );
        });

        it('adds multiple selectors', () => {
            new SelectorsRegister().addSelectors(
                ['.first', { color: 'red' }],
                ['.second', { color: 'blue' }],
            );

            expect(document.head.querySelector('style')?.textContent).toBe(
                '.first { color: red; }.second { color: blue; }',
            );
        });

        it.each([
            ['class', '.card', 'div', 'card', ''],
            ['element', 'article', 'article', '', ''],
            ['ID', '#message', 'div', '', 'message'],
        ])('applies a rule using a %s selector', (_name, selector, tag, className, id) => {
            new SelectorsRegister().addSelectors(selector, { color: 'red' });
            const element = document.createElement(tag);
            element.className = className;
            element.id = id;
            document.body.appendChild(element);

            expect(getComputedStyle(element).color).toBe('rgb(255, 0, 0)');
        });

        it('skips identical rules within an instance', () => {
            new SelectorsRegister()
                .addSelectors('.card', { color: 'red' })
                .addSelectors('.card', { color: 'red' });

            expect(document.head.querySelector('style')?.sheet?.cssRules).toHaveLength(1);
        });

        it('adds identical rules independently across instances', () => {
            new SelectorsRegister().addSelectors('.card', { color: 'red' });
            new SelectorsRegister().addSelectors('.card', { color: 'red' });

            expect(
                [...document.head.querySelectorAll('style')].map((style) => style.textContent),
            ).toEqual(['.card { color: red; }', '.card { color: red; }']);
        });

        it('skips a previously added rule even after another rule changes the selector', () => {
            new SelectorsRegister()
                .addSelectors('.card', { color: 'red' })
                .addSelectors('.card', { color: 'blue' })
                .addSelectors('.card', { color: 'red' });

            expect(document.head.querySelector('style')?.textContent).toBe(
                '.card { color: red; }.card { color: blue; }',
            );
        });

        it('does nothing when no selectors are provided', () => {
            new SelectorsRegister().addSelectors();

            expect(document.head.querySelector('style')?.textContent).toBe('');
        });
    });

    it.each([
        ['registerImport', (styles: SelectorsRegister) => styles.registerImport('/fonts.css')],
        ['addCssVariable', (styles: SelectorsRegister) => styles.addCssVariable('--accent', 'red')],
        [
            'addSelectors',
            (styles: SelectorsRegister) => styles.addSelectors('.card', { color: 'red' }),
        ],
    ])('%s returns the instance', (_name, invoke) => {
        const styles = new SelectorsRegister();

        expect(invoke(styles)).toBe(styles);
    });

    it.each([
        ['registerImport', (styles: SelectorsRegister) => styles.registerImport('/fonts.css')],
        ['addCssVariable', (styles: SelectorsRegister) => styles.addCssVariable('--accent', 'red')],
    ])('%s returns the instance when cached', (_name, invoke) => {
        const styles = new SelectorsRegister();
        invoke(styles);

        expect(invoke(styles)).toBe(styles);
    });
});
