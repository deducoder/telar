<script lang="ts">
	import '../shared/hold.js';
	interface Day {
		/** Two letters, like "Lu". One letter is not enough: Martes and Miércoles would both be M. */
		short: string;
		/** The full name, read by a screen reader and used in the help. */
		name: string;
	}

	interface Props {
		/** The label of the field. */
		label: string;
		/** The seven days, from Monday to Sunday. */
		days: Day[];
		/** The chosen days, as indexes into `days`. Bind it with `bind:value`. */
		value?: number[];
		/** The words of the help under the days; the product writes them in its language. */
		words: {
			/** Nothing chosen, like "Ningún día". */
			none: string;
			/** All seven, like "Todos los días". */
			all: string;
			/** Three or more days in a row, like "de lunes a viernes". */
			range: (from: string, to: string) => string;
			/** The parts of the sentence, joined the way the language does it: commas and "y". */
			join: (parts: string[]) => string;
		};
		onchange?: (value: number[]) => void;
	}

	let { label, days, value = $bindable([]), words, onchange }: Props = $props();

	const uid = $props.id();

	/** What was chosen, in words. The week runs from the first day to the last and does not wrap around. */
	const sentence = $derived.by(() => {
		const chosen = [...new Set(value)].sort((a, b) => a - b);
		if (chosen.length === 0) return words.none;
		if (chosen.length === days.length) return words.all;
		const name = (i: number) => days[i].name.toLocaleLowerCase();
		const parts: string[] = [];
		for (let start = 0; start < chosen.length; ) {
			let end = start;
			while (end + 1 < chosen.length && chosen[end + 1] === chosen[end] + 1) end++;
			if (end - start >= 2) parts.push(words.range(name(chosen[start]), name(chosen[end])));
			else for (let i = start; i <= end; i++) parts.push(name(chosen[i]));
			start = end + 1;
		}
		const text = words.join(parts);
		return text.charAt(0).toLocaleUpperCase() + text.slice(1);
	});

	function toggle(index: number) {
		value = value.includes(index) ? value.filter((i) => i !== index) : [...value, index];
		onchange?.(value);
	}
</script>

<div class="t-field">
	<span class="t-label" id="{uid}-label">{label}</span>
	<div class="t-days" role="group" aria-labelledby="{uid}-label">
		{#each days as day, i (day.name)}
			<button type="button" aria-pressed={value.includes(i)} aria-label={day.name} onclick={() => toggle(i)}>{day.short}</button>
		{/each}
	</div>
	<span class="t-help" aria-live="polite">{sentence}.</span>
</div>
