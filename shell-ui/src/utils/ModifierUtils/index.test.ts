import { describe, expect, it } from 'vitest';
import ModifierUtils from './index';

describe('updateModifierClass', () => {
    it.each([
        ['uses the fallback for a missing previous value', 'text--md', null, 'lg', 'text--lg'],
        ['replaces the previous value', 'text--lg', 'lg', 'xl', 'text--xl'],
        ['restores the fallback for a missing next value', 'text--lg', 'lg', null, 'text--md'],
    ])('%s', (_name, initial, previous, next, expected) => {
        const element = document.createElement('div');
        element.className = initial;
        new ModifierUtils().updateModifierClass(element, 'text--', previous, next, 'md');

        expect(element.className).toBe(expected);
    });
});

describe('updateBooleanClasses', () => {
    it.each([
        ['text--regular', true, 'text--bold'],
        ['text--bold', false, 'text--regular'],
    ])('changes %s when enabled is %s', (initial, enabled, expected) => {
        const element = document.createElement('div');
        element.className = initial;
        new ModifierUtils().updateBooleanClasses(element, enabled, 'text--bold', 'text--regular');

        expect(element.className).toBe(expected);
    });
});
