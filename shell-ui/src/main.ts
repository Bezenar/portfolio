import '@portfolio/core-styles/utility/index.scss';
import './styles';
import './cmpRegistry';
import CreateElement from './utils/CreateElement';

const element = new CreateElement('div').setClassNames('container').content([
    new CreateElement('text-element').setAttribute({ as: 'p', size: 'md', text: 'Hello World' }),
    new CreateElement('div').content([
        new CreateElement('text-element').setAttribute({
            as: 'p',
            size: 'md',
            text: 'Nested Hello World',
        }),
        new CreateElement('text-element').setAttribute({
            as: 'p',
            size: 'xl',
            variant: 'secondary',
            text: 'Another Nested Hello World',
        }),
    ]),
]);

document.body.appendChild(element.elementNode);
