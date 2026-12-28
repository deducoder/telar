import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What it says: one or two words. One that does not fit is cut. */
    label: string;
    /** Whether the filter is on. Bindable. */
    pressed?: boolean;
    /** How many there are of what it filters, after the text. */
    count?: number;
    /** Its X was touched: the product takes it out of its list, or asks first. With it the chip is one that is removed, not a filter. */
    onremove?: () => void;
    /** What a screen reader hears of its X, with what it removes: «Quitar Diseño». */
    removeLabel?: string;
    /** 32 instead of 40, for a bar or a card. */
    size?: 'small' | 'default';
    /** It is seen but not touched. */
    disabled?: boolean;
    /** A symbol or an `Avatar` before the text. In a filter that is on, the check takes its place. */
    start?: Snippet;
}
/** It filters or it is removed, never the two. */
type Filter = Omit<Props, 'onremove' | 'removeLabel'> & {
    onremove?: undefined;
    removeLabel?: undefined;
};
type Removable = Omit<Props, 'pressed' | 'count' | 'onremove' | 'removeLabel'> & {
    onremove: () => void;
    removeLabel: string;
    pressed?: undefined;
    count?: undefined;
};
type $$ComponentProps = Filter | Removable;
declare const Chip: import("svelte").Component<$$ComponentProps, {}, "pressed">;
type Chip = ReturnType<typeof Chip>;
export default Chip;
