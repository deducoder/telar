/** The first letter or number of a word, with the marks that go on it. A number inside an emoji (1️⃣) is not one. */
const FIRST = /(?:\p{L}|\p{Nd}(?!\uFE0F?\u20E3))\p{M}*/u;
/** The first letter of the first and of the last word of a name, in capitals; one letter for one word, and nothing for a name with no letters, as a phone. */
export function initials(name) {
    if (!/\p{L}/u.test(name))
        return '';
    // Letter and accent in one sign where there is one, which every font draws better
    const letters = name.normalize('NFC').split(/\s+/).flatMap((word) => word.match(FIRST)?.[0] ?? []);
    return (letters[0] + (letters.length > 1 ? letters.at(-1) : '')).toLocaleUpperCase('es-MX');
}
