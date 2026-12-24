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
		/** What it says for 2 s once the text is copied. */
		copiedLabel?: string;
		variant?: 'primary' | 'tonal' | 'secondary' | 'text';
		small?: boolean;
		oncopy?: (value: string) => void;
	}

	let { value, label, copiedLabel = 'Copiado', variant = 'tonal', small = false, oncopy, ...rest }: Props = $props();

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const SAID_FOR = 2000;

	/** What it answers to a press, while it says it. */
	let answer = $state<'copied'>();
	let timer: ReturnType<typeof setTimeout> | undefined;
	/** The last press: the answer of an older one, or one that arrives when the button is gone, says nothing. */
	let last = 0;
	$effect(() => () => {
		last = -1;
		clearTimeout(timer);
	});

	async function copy(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		const text = value;
		const mine = ++last;
		// From the place of the button: a dialog that keeps the focus inside it lets the old command work there
		const done = await copyText(text, event.currentTarget.parentElement ?? document.body);
		if (mine !== last || !done) return;
		answer = 'copied';
		clearTimeout(timer);
		timer = setTimeout(() => (answer = undefined), SAID_FOR);
		oncopy?.(text);
	}
</script>

<Button {...rest} {variant} {small} aria-label={label} onclick={copy}>
	<!-- All that it can say is in its place from the start: the button is as wide as its longest text -->
	<span class="t-swap" aria-hidden="true">
		<svg class={['t-ico t-ico--20', answer && 'is-out']} viewBox="0 -960 960 960"><path d={COPY} /></svg>
		<svg class={['t-ico t-ico--20', answer !== 'copied' && 'is-out']} viewBox="0 -960 960 960"><path d={CHECK} /></svg>
	</span>
	<span class="t-swap t-swap--text" aria-hidden="true">
		<span class={[answer && 'is-out']}>{label}</span>
		<span class={[answer !== 'copied' && 'is-out']}>{copiedLabel}</span>
	</span>
</Button>
<span class="t-vh" role="status">{answer === 'copied' ? copiedLabel : ''}</span>
