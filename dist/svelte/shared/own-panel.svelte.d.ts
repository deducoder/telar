interface Fields {
    /** The field of the browser, which its form sends and a phone opens. */
    readonly input: HTMLInputElement | undefined;
    /** What takes its place where the panel is the one of Telar. */
    readonly control: HTMLElement | undefined;
}
/** Whether a picker opens the panel of Telar and not the one of the device. It is known in the page: the server draws the field of the browser. */
export declare function ownPanel(fields: Fields): {
    readonly own: boolean;
};
export {};
