import '../shared/hold.js';
interface Props {
    /** Whose it is: its initials come from here. */
    name: string;
    /** The address of the photo. Without it, or if it does not load, the initials stay. */
    src?: string;
    /** 32 next to a text, 48 in a row or 120 at the head of a profile. */
    size?: 'small' | 'default' | 'large';
    /** `square` for what is not a person, as a team or a project. */
    shape?: 'circle' | 'square';
}
declare const Avatar: import("svelte").Component<Props, {}, "">;
type Avatar = ReturnType<typeof Avatar>;
export default Avatar;
