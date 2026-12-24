<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { copyText } from '../shared/clipboard';
	import Button from '../Button/Button.svelte';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children' | 'value' | 'onclick' | 'oncopy' | 'aria-label'> {
		/** The text that is copied. */
		value: string;
		/** What the button says and the name a screen reader hears. */
		label: string;
		variant?: 'primary' | 'tonal' | 'secondary' | 'text';
		small?: boolean;
		oncopy?: (value: string) => void;
	}

	let { value, label, variant = 'tonal', small = false, oncopy, ...rest }: Props = $props();

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';

	async function copy(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		const text = value;
		// From the place of the button: a dialog that keeps the focus inside it lets the old command work there
		if (await copyText(text, event.currentTarget.parentElement ?? document.body)) oncopy?.(text);
	}
</script>

<Button {...rest} {variant} {small} aria-label={label} onclick={copy}>
	<svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d={COPY} /></svg>
	<span>{label}</span>
</Button>
