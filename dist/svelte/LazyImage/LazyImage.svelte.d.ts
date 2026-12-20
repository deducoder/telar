import '../shared/hold.js';
import type { HTMLImgAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLImgAttributes, 'class' | 'loading' | 'decoding' | 'alt' | 'src' | 'name'> {
    src?: string;
    alt: string;
    /** The proportion of the box, which holds its place while the image loads. */
    ratio?: '1x1' | '4x3' | '16x9' | '3x4';
    /** An image above the fold turns lazy loading off. */
    eager?: boolean;
    /** In a photo card, the name of what it shows: it goes in the place of a missing photo instead of the icon. */
    name?: string;
}
declare const LazyImage: import("svelte").Component<Props, {}, "">;
type LazyImage = ReturnType<typeof LazyImage>;
export default LazyImage;
