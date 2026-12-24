/** The squares of the QR of a text: `side` of them on each edge, and `d`, the path that fills the dark ones. Throws when the text is longer than the largest QR. */
export declare function drawQr(text: string, correction: 'L' | 'M' | 'Q' | 'H'): {
    side: number;
    d: string;
};
