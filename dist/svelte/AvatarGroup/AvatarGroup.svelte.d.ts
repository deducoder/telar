import '../shared/hold.js';
interface Props {
    /** The people, in order: the first ones are seen. */
    people: {
        name: string;
        src?: string;
    }[];
    /** What a screen reader says of all of them, as "Participan 5 personas". */
    label: string;
    /** How many are seen before the count of the ones left; one at least. */
    max?: number;
    /** 32 in a row or a card, or 48. */
    size?: 'small' | 'default';
}
declare const AvatarGroup: import("svelte").Component<Props, {}, "">;
type AvatarGroup = ReturnType<typeof AvatarGroup>;
export default AvatarGroup;
