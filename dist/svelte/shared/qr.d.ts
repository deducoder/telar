/** The squares of a QR: `side` of them on each edge, and `d`, the path that fills the dark ones. Throws when `data`, one byte per character, is longer than the largest QR. */
export declare function drawQr(data: string, correction: 'L' | 'M' | 'Q' | 'H'): {
    side: number;
    d: string;
};
