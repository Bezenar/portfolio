import { describe, expect, it } from 'vitest';
import ModifierUtils from '@utils/ModifierUtils';

describe('updateModifierClass', () => {
    it.each([
        [
            'adds a class without removing existing classes',
            'base',
            'text--lg',
            undefined,
            'base text--lg',
        ],
        ['replaces the previous class', 'text--lg', 'text--xl', 'text--lg', 'text--xl'],
        [
            'adds the next class if the previous class is absent',
            'base',
            'text--md',
            'text--lg',
            'base text--md',
        ],
    ])('%s', (_name, initial, next, previous, expected) => {
        const element = document.createElement('div');
        element.className = initial;
        new ModifierUtils(element).updateModifierClass(next, previous);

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
        new ModifierUtils(element).updateBooleanClasses(enabled, 'text--bold', 'text--regular');

        expect(element.className).toBe(expected);
    });
});
