type Paired = { light?: string; dark?: string };
type Token = { name: string; value: unknown };
type Tokens = { color: { roles: Token[] }; elevation: Token[] };

const isPaired = (value: unknown): value is Paired => typeof value === 'object' && value !== null;

/** A value made only of references to other tokens (`{accent}`), with no literal color of its own. */
const onlyReferences = (value: string) => /\{[a-z0-9-]+\}/.test(value) && !/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(value);

function complete(token: Token): boolean {
	if (isPaired(token.value)) return typeof token.value.light === 'string' && typeof token.value.dark === 'string';
	return typeof token.value === 'string' && onlyReferences(token.value);
}

/** Throws when a token that changes with the theme (a color role or an elevation) lacks its light or dark value. */
export function assertLightAndDark(tokens: Tokens): void {
	const incomplete = [...tokens.color.roles, ...tokens.elevation].filter((token) => !complete(token));
	if (incomplete.length > 0) throw new Error(`These color tokens lack a light or dark value: ${incomplete.map((token) => token.name).join(', ')}.`);
}
