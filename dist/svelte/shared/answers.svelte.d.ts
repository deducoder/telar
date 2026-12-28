interface Asked {
    /** The field of the browser, which its form sends. */
    readonly input: HTMLInputElement | HTMLSelectElement | undefined;
    /** What the person reaches: the field of the browser, or what takes its place. */
    readonly control: HTMLInputElement | HTMLSelectElement | HTMLButtonElement | undefined;
    readonly empty: boolean;
    /** The product says that the form was sent. */
    readonly submitted: boolean;
    /** What is wrong, in the words of the product. */
    readonly error: string | undefined;
    /** The person is still writing: what the field cannot take keeps its form, and is not said yet. */
    readonly writing?: boolean;
    /** What the browser says that is missing goes under the field, though the field is the one of the browser. */
    readonly inPlace?: boolean;
    /** What the field cannot take of what it has: what it says of it, nothing when it only draws its border, and what the browser hears. It wins over `error`. */
    readonly problem: {
        said: string | undefined;
        refused: string;
    } | undefined;
}
/** How a picker answers, as Field does: what is wrong shows after leaving it or when its form is sent, and its form is not sent with what it cannot take. */
export declare function answers(asked: Asked): {
    /** What it says under it; `true` only draws its border. */
    readonly wrong: string | true | undefined;
    /** The focus left the field and its panel. */
    left: () => void | undefined;
    fresh: () => void;
    refuse: (event: Event) => void;
    /** What is wrong shows now, without leaving the field. */
    check: () => void;
};
export {};
