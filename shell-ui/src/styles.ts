import { CSS_ROOT_VARIABLES, COMMON_SIZES, COMMON_VARIANTS } from './constants';
import SelectorsRegister, { type T_SingleArg } from './registers/SelectorsRegister';

new SelectorsRegister()
    .registerImport(
        'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&display=swap',
    )
    .addCssVariable(...Object.entries(CSS_ROOT_VARIABLES))
    .addSelectors('*', {
        'box-sizing': 'border-box',
        margin: '0',
        padding: '0',
    })
    .addSelectors('body', {
        'background-color': 'var(--background-color)',
        'font-family': 'var(--font-family)',
    })
    .addSelectors('.container', {
        width: '90%',
        'max-width': '1200px',
        margin: '0 auto',
    })
    .addSelectors('.header', {
        'padding-top': '60px',
    })
    .addSelectors(
        ...COMMON_VARIANTS.map<T_SingleArg>((variant) => [
            `.text--${variant}`,
            { color: `var(--text-color-${variant})` },
        ]),
    )
    .addSelectors(
        ...COMMON_SIZES.map<T_SingleArg>((size) => [
            `.text--${size}`,
            { 'font-size': `var(--font-size-${size})` },
        ]),
    )
    .addSelectors(
        ['.text--bold', { 'font-weight': 'var(--font-weight-bold)' }],
        ['.text--regular', { 'font-weight': 'var(--font-weight-regular)' }],
    );
