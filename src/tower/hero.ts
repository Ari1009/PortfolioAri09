import { portrait } from '../play/me';

let picture = '';
export const face = () => (picture ||= portrait().toDataURL());
