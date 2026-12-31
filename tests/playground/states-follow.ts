/**
 * The states of the piece on the page that do not look as the list of states says, read from what the browser paints. It runs in the page,
 * so everything it needs is inside it.
 */
export function departs(): string[] {
	const at = (state: string) => document.querySelector<HTMLElement>(`[data-piece] [data-state="${state}"] .place`)!;
	const inside = (state: string) => [...at(state).querySelectorAll<HTMLElement>('[data-held] *')];
	const probe = at('Reposo').appendChild(document.createElement('i'));
	const color = (value: string) => {
		probe.style.color = value;
		return getComputedStyle(probe).color;
	};
	const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
	const paint = (...layers: string[]) => {
		for (const one of [color('var(--surface)'), ...layers]) {
			canvas.fillStyle = one;
			canvas.fillRect(0, 0, 1, 1);
		}
		return [...canvas.getImageData(0, 0, 1, 1).data.slice(0, 3)];
	};
	const near = (one: number[], two: number[], by = 3) => one.every((value, i) => Math.abs(value - two[i]) <= by);
	/** What is under the text of a node: its background and the veil that covers it whole. */
	const ground = (node: Element) => {
		const { backgroundColor, boxShadow } = getComputedStyle(node);
		const veil = /px inset/.test(boxShadow) && parseFloat(boxShadow.match(/(\S+)px inset/)![1]) > 1000 ? boxShadow.slice(0, boxShadow.lastIndexOf(')') + 1) : '';
		return paint(backgroundColor, ...(veil ? [veil] : []));
	};
	const amount = (name: string) => getComputedStyle(probe).getPropertyValue(`--state-${name}`).trim();
	const names = { accent: color('var(--accent)'), danger: color('var(--danger)'), success: color('var(--success)') };
	const lined = (node: Element) => { const now = getComputedStyle(node); return [now.borderTopWidth === '0px' ? '' : now.borderTopColor, now.outlineStyle === 'none' ? '' : now.outlineColor, now.boxShadow]; };
	const follows: Record<string, () => boolean> = {
		...Object.fromEntries([['Señalado', 'hover'], ['Presionado', 'press']].map(([state, name]) => [state, () => {
			const before = inside('Reposo');
			return inside(state).some((node, i) => {
				const rest = ground(before[i]);
				const now = ground(node);
				return !near(rest, now, 0) && near(now, paint(`rgb(${rest.join(' ')})`, color(`color-mix(in srgb, var(--text) ${amount(name)}, transparent)`)));
			});
		}])),
		Elegido: () => {
			const chosen = inside('Elegido');
			const colors = [names.accent, color(`color-mix(in srgb, var(--accent) ${amount('selected')}, transparent)`)].map((one) => paint(one));
			// A radio is filled with its own edge
			const blue = chosen.some((node) => colors.some((one) => near(ground(node), one)) || (parseFloat(getComputedStyle(node).borderTopWidth) > 3 && getComputedStyle(node).borderTopColor === names.accent));
			// What a pointer adds to what is chosen is what it adds to the rest
			const at = inside('Señalado').flatMap((node, i) => (node.classList.contains('is-hover') && chosen[i] ? [chosen[i]] : []));
			const adds = at.every((node) => {
				const all = [node, ...node.querySelectorAll('*')] as HTMLElement[];
				const moving = all.map((one) => [one, one.style.transition] as const);
				for (const one of all) one.style.transition = 'none';
				const before = all.map(ground);
				node.classList.add('is-hover');
				const after = all.map(ground);
				node.classList.remove('is-hover');
				for (const [one, was] of moving) one.style.transition = was;
				return all.some((_, i) => !near(before[i], after[i], 0) && near(after[i], paint(`rgb(${before[i].join(' ')})`, color(`color-mix(in srgb, var(--text) ${amount('hover')}, transparent)`))));
			});
			return blue && adds;
		},
		// The ring is of the node, or of what makes its place bigger
		Foco: () => inside('Foco').flatMap((node) => [getComputedStyle(node), getComputedStyle(node, '::after')]).some((now) => now.outlineStyle === 'solid' && now.outlineWidth !== '0px' && now.outlineOffset === '2px' && [names.accent, names.danger].includes(now.outlineColor)),
		Esperando: () => !inside('Esperando').some((node) => getComputedStyle(node).opacity === '0.5'),
		Apagado: () => inside('Apagado').some((node) => getComputedStyle(node).opacity === '0.5') || inside('Apagado').some((node, i) => (node.textContent || (node as HTMLInputElement).value) && getComputedStyle(node).color === color('var(--text-muted)') && inside('Reposo')[i] && getComputedStyle(inside('Reposo')[i]).color !== color('var(--text-muted)')),
		Comprobado: () => inside('Comprobado').some((node) => lined(node).some((one) => one.includes(names.success))),
		Error: () => inside('Error').some((node) => lined(node).some((one) => one.includes(names.danger)))
	};
	const wrong = Object.keys(follows).filter((state) => at(state).querySelector('[data-held]') && !follows[state]());
	probe.remove();
	return wrong;
}
