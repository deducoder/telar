import '../shared/hold.js';
interface Props {
    /** Whose it is: its initials come from here. */
    name: string;
    /** The address of the photo. Without it, or if it does not load, the initials stay. */
    src?: string;
}
declare const Avatar: import("svelte").Component<Props, {}, "">;
type Avatar = ReturnType<typeof Avatar>;
export default Avatar;
