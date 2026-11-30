import '@portfolio/core-styles/utility/index.scss';
import './styles';
import './cmpRegistry';

document.body.classList.add('body');
const text = document.createElement('text-element');
text.setAttribute('as', 'p');
text.setAttribute('text', '123');
text.setAttribute('size', 'md');
text.setAttribute('variant', 'primary');
text.setAttribute('bold', 'false');

document.body.appendChild(text);
