import '@portfolio/core-styles/utility/index.scss';
import './styles';
import './cmpRegistry';
import CreateElement from '@utils/CreateElement';

const header = new CreateElement('header')
    .setClassNames('header', 'container', 'flex', 'dir-column', 'wid-100', 'gap-1')
    .content([
        new CreateElement('text-element').setProp({
            variant: 'secondary',
            size: 'sm',
            text: '~/portfolio $ git log --graph --all',
        }),
        new CreateElement('text-element').setProp({
            size: 'xl',
            text: 'Maksim Bezenar',
        }),
        new CreateElement('text-element').setProp({
            variant: 'secondary',
            text: 'Frontend architect. Each branch is a framework, each commit is a standalone micro-frontend.',
        }),
        new CreateElement('text-element').setProp({
            variant: 'secondary',
            text: 'Click a commit to check it out.',
        }),
    ]);

// const main = new CreateElement('main').setClassNames('container').content([
//     new CreateElement('pill-element')
//         .setProp({
//             size: 'lg',
//             rounding: 'md',
//             variant: 'svelte',
//         })
//         .content([
//             new CreateElement('colored-dot').setProp({
//                 color: 'vue',
//             }),
//             new CreateElement('text-element').setProp({
//                 text: 'test',
//             }),
//         ]),
// ]);

const main = new CreateElement('main').setClassNames('container').content([
    new CreateElement('branch-pill').setProp({
        variant: 'vue',
        text: 'test',
    }),
]);

document.body.appendChild(header.elementNode);

document.body.appendChild(main.elementNode);
