export { tipOf };
import '../shared/hold.js';
import { type Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import { type Tip } from '../shared/tip.svelte';
interface Props {
    /** What appears next to the control inside it. */
    text?: string;
    /** The name of the button that it draws: its `aria-label` and the text of its tooltip. */
    label?: string;
    /** The classes of the button that it draws. */
    buttonClass?: string;
    /** The control; with `label`, the icon. */
    children: Snippet;
}
type Around = Pick<Props, 'children'> & {
    text: string;
    label?: undefined;
    buttonClass?: undefined;
};
type Drawn = Omit<HTMLButtonAttributes, 'class' | 'children' | 'aria-label'> & Omit<Props, 'text' | 'label'> & {
    label: string;
    text?: undefined;
};
type $$ComponentProps = Around | Drawn;
declare const tipOf: (tip: Tip, text: string, id?: string) => ReturnType<import("svelte").Snippet>;
declare const Tooltip: import("svelte").Component<$$ComponentProps, {}, "">;
type Tooltip = ReturnType<typeof Tooltip>;
export default Tooltip;
