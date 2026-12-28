import { declaredProps, listed } from '../../guard/components-readme';
import { sectionsOf } from '../../guard/readme-sections';

/**
 * Whether the source of a component declares no props: its `interface Props` has no members and it takes nothing by name, only the
 * attributes it passes on. Such a component has no table of props and no controls to try it with.
 */
export const takesNoProps = (source: string): boolean => declaredProps(source).length === 0 && /\blet \{ \.\.\.\w+ \}: Props = \$props\(\);/.test(source);

/**
 * What the README of a component and the controls of its example to try lack or have too much of, from what its source declares. `says`
 * are the props the controls change, with what an option carries as `options.detail`; `uncontrolled`, the props that need no control.
 */
export function controlProblems(source: string, readme: string, says: string[], uncontrolled: string[] = []): string[] {
	const controlled = says.map((one) => one.split('.')[0]);
	if (takesNoProps(source)) {
		return [
			...(sectionsOf(readme).some(({ heading }) => heading === 'Props') ? ['it declares no props and its README has a Props section'] : []),
			...controlled.map((one) => `it declares no props and has a control for \`${one}\``)
		];
	}
	const props = listed(readme, ['Props']);
	if (!props.length) return ['its README has no table of its props'];
	// What an option can carry (`detail?`) is chosen too, as `options.detail`
	const carried = [...(readme.match(/^\| `options` \|.*$/m)?.[0] ?? '').matchAll(/(\w+)\?:/g)].map(([, field]) => field);
	return [
		...carried.filter((field) => !says.includes(`options.${field}`)).map((field) => `no control for \`options.${field}\``),
		...props.filter((prop) => !controlled.includes(prop) && !uncontrolled.includes(prop)).map((prop) => `no control for \`${prop}\``),
		...uncontrolled.filter((prop) => controlled.includes(prop) || !props.includes(prop)).map((prop) => `\`${prop}\` is named as without control and is not`)
	];
}
