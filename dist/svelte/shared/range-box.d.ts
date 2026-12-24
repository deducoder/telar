/** What a box of a range and the piece it holds tell each other. The range draws the name, the help and the error once for its two boxes. */
export interface InRange {
    /** The ids of what the range says under its boxes. */
    readonly describedby: string | undefined;
    /** The period is wrong, so both boxes are. */
    readonly wrong: boolean;
    /** It is the second box: what it opens ends where it ends, and not past the range. */
    readonly last: boolean;
    /** What is wrong with this box alone, which the range says; `true` only draws its border. */
    tell(error: string | boolean | undefined): void;
}
/** What is drawn inside is the piece of one box of a range. */
export declare const holdBox: (box: InRange) => void;
/** The box a piece is in, when it is the one of a range. */
export declare const rangeBox: () => InRange | undefined;
/** The frame of the piece takes the box: a field in something the piece opens is not of the range. */
export declare function takeBox(): InRange | undefined;
