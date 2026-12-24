import '../shared/hold.js';
import { type Status } from '../shared/status';
interface Props {
    /** The steps of the process, in order. The product writes the name and chooses the status; the symbol and the tone are Telar's. */
    steps: {
        name: string;
        detail?: string;
        status: Status;
    }[];
    /** `horizontal` for three to five short names, under a bar: a single step is drawn in vertical. `compact` for a place that is not the one of the process: only the step it is at, over the bar. */
    layout?: 'vertical' | 'horizontal' | 'compact';
    /** What the steps are of, for a screen reader, when no title next to them says it. */
    label?: string;
    /** The words of each status, as they are read after the name of the step. */
    statusLabels?: Partial<Record<Status, string>>;
    /** The detail of the steps that are left, while another one stops the process. */
    heldLabel?: string;
    /** In compact, which step it is at and how many there are. */
    countLabel?: (step: number, total: number) => string;
}
declare const Steps: import("svelte").Component<Props, {}, "">;
type Steps = ReturnType<typeof Steps>;
export default Steps;
