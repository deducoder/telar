/** The close and the back arrow of Material Symbols (`close` and `arrow_back`, as `tokens/tokens.json` keeps them). */
export const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
export const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
// Both icons are bars of one thickness, and each bar is four corners: the same corner at both ends. The two diagonals of the X
// keep their angle (they slide left and get shorter into the head of the arrow) and the shaft grows from the middle, so the
// three have the same thickness the whole way and nothing is stretched.
const BARS = [
    {
        close: [
            [200, -256],
            [704, -760],
            [760, -704],
            [256, -200]
        ],
        back: [
            [160, -480],
            [480, -800],
            [537, -744],
            [273, -480]
        ]
    },
    {
        close: [
            [200, -704],
            [256, -760],
            [760, -256],
            [704, -200]
        ],
        back: [
            [160, -480],
            [273, -480],
            [537, -216],
            [480, -160]
        ]
    },
    {
        close: [
            [480, -520],
            [480, -520],
            [480, -440],
            [480, -440]
        ],
        back: [
            [240, -520],
            [800, -520],
            [800, -440],
            [240, -440]
        ]
    }
];
const round = (value) => +value.toFixed(1);
/** The path of the icon `progress` of the way from the close (0) to the back arrow (1). At both ends it is the icon itself, as written. */
export function shape(progress) {
    if (progress <= 0)
        return CLOSE;
    if (progress >= 1)
        return BACK;
    return BARS.map(({ close, back }) => 'M' + close.map(([x, y], at) => `${round(x + (back[at][0] - x) * progress)} ${round(y + (back[at][1] - y) * progress)}`).join('L') + 'Z').join('');
}
