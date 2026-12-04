export const CSS_ROOT_VARIABLES = {
    '--font-size-xl': '60px',
    '--font-size-lg': '36px',
    '--font-size-md': '16px',
    '--font-size-sm': '14px',
    '--font-size-xs': '12px',
    '--font-size-xxs': '10px',
    '--font-weight-bold': '700',
    '--font-weight-regular': '400',
    '--font-family': "'JetBrains Mono', 'Arial, sans-serif'",
    '--brand-color-vanilla': '#eab523',
    '--brand-color-react': '#00c1eb',
    '--brand-color-vue': '#4ad496',
    '--brand-color-angular': '#fd736d',
    '--brand-color-svelte': '#ff723a',
    '--brand-color-shell': '#75e07c',
    '--background-color': '#0b0d12',
    '--background-color-secondary': '#13161c',
    '--text-color-primary': '#e1e5eb',
    '--text-color-secondary': '#7f8793',
    '--border-color-primary': '#292e36',
} as const;

export const COMMON_VARIANTS = ['primary', 'secondary'] as const;
export const COMMON_SIZES = ['xl', 'lg', 'md', 'sm', 'xs', 'xxs'] as const;
export const BRANDED_COLORS_NAMES = Object.keys(CSS_ROOT_VARIABLES).reduce<string[]>((acc, key) => {
    if (key.startsWith('--brand-color-')) {
        let parsed = key.replace('--brand-color-', '');

        acc.push(parsed);
    }

    return acc;
}, []);
