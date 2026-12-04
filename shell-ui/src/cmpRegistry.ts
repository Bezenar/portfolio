import ComponentRegister from '@registers/ComponentRegister';
import TextElement from '@atoms/Text';
import PillElement from '@atoms/Pill';
import ColoredDotElement from '@atoms/ColoredDot';
import BranchPillElement from '@molecules/BranchPill';

new ComponentRegister()
    .registerComponent('text-element', TextElement)
    .registerComponent('pill-element', PillElement)
    .registerComponent('colored-dot', ColoredDotElement)
    .registerComponent('branch-pill', BranchPillElement);
