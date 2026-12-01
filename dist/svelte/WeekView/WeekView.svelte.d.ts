import '../shared/hold.js';
interface WeekEvent {
    id: string;
    title: string;
    /** The time as written for the person, like "10:00 a 11:00". */
    time: string;
    /** Minutes from midnight. */
    start: number;
    end: number;
}
interface Day {
    key: string;
    weekday: string;
    date: string;
    /** The day of today: its head takes the accent. */
    today?: boolean;
    /** A day off, like the weekend: a fainter block. */
    off?: boolean;
    /** The current time in minutes from midnight; only the day of today has it. */
    now?: number;
    events: WeekEvent[];
}
interface View {
    value: string;
    label: string;
}
interface Props {
    /** What the week is for a screen reader. */
    label: string;
    days: Day[];
    startHour?: number;
    endHour?: number;
    hourHeight?: number;
    /** The range shown, like "23 a 29 de noviembre". Without it there is no bar. */
    title?: string;
    prevLabel?: string;
    nextLabel?: string;
    todayLabel?: string;
    viewsLabel?: string;
    views?: View[];
    view?: string;
    onprev?: () => void;
    onnext?: () => void;
    ontoday?: () => void;
    onview?: (value: string) => void;
}
declare const WeekView: import("svelte").Component<Props, {}, "view">;
type WeekView = ReturnType<typeof WeekView>;
export default WeekView;
