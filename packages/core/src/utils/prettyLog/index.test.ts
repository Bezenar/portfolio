import { afterEach, expect, it, vi } from 'vitest';
import prettyLog, { colors } from './index.js';
import { LogType } from '../../types.js';

const spyOnConsole = vi.spyOn(console, 'log').mockImplementation(() => {});

afterEach(() => {
    spyOnConsole.mockClear();
    vi.useRealTimers();
});

it('Should call console.log', () => {
    prettyLog('Test message');

    expect(spyOnConsole).toHaveBeenCalled();
});

it('Should show date at the beginning of the log', () => {
    const date = new Date('2024-01-02T03:04:05.000Z');
    vi.useFakeTimers();
    vi.setSystemTime(date);
    prettyLog('Test message');

    const logMessage = spyOnConsole.mock.calls[0]![0];

    expect(logMessage.startsWith(`[${date.toLocaleString()}]:`)).toBe(true);
});

it.each<LogType>(['default', 'error', 'warning', 'success'])(
    'Should apply correct color for type "%s"',
    (type) => {
        prettyLog('Test message', type);

        const logMessage = spyOnConsole.mock.calls[0]![0];

        expect(logMessage).toContain(colors[type]);
    },
);
