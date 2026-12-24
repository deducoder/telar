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
		/** What it says for 2 s when the text could not be copied, or there is none. */
		errorLabel?: string;
		variant?: 'primary' | 'tonal' | 'secondary' | 'text';
		small?: boolean;
		oncopy?: (value: string) => void;
		oncopyerror?: (value: string) => void;
	}

	let { value, label, copiedLabel = 'Copiado', errorLabel = 'No se copió', variant = 'tonal', small = false, oncopy, oncopyerror, ...rest }: Props = $props();

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const SAID_FOR = 2000;

	/** What it answers to a press, while it says it. */
	let answer = $state<'copied' | 'error'>();
	const said = $derived(answer && (answer === 'copied' ? copiedLabel : errorLabel));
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
		// Copying nothing would empty the clipboard of the person
		const done = text !== '' && (await copyText(text, event.currentTarget.parentElement ?? document.body));
		if (mine !== last) return;
		answer = done ? 'copied' : 'error';
		clearTimeout(timer);
		timer = setTimeout(() => (answer = undefined), SAID_FOR);
		(done ? oncopy : oncopyerror)?.(text);
	}
</script>

<Button {...rest} {variant} {small} aria-label={label} onclick={copy}>
	<!-- All that it can say is in its place from the start: the button is as wide as its longest text -->
	<span class="t-swap" aria-hidden="true">
		<svg class={['t-ico t-ico--20', answer && 'is-out']} viewBox="0 -960 960 960"><path d={COPY} /></svg>
		<svg class={['t-ico t-ico--20', answer !== 'copied' && 'is-out']} viewBox="0 -960 960 960"><path d={CHECK} /></svg>
		<svg class={['t-ico t-ico--20', answer !== 'error' && 'is-out']} viewBox="0 -960 960 960"><path d={CLOSE} /></svg>
	</span>
	<span class="t-swap t-swap--text" aria-hidden="true">
		<span class={[answer && 'is-out']}>{label}</span>
		<span class={[answer !== 'copied' && 'is-out']}>{copiedLabel}</span>
		<span class={[answer !== 'error' && 'is-out']}>{errorLabel}</span>
	</span>
</Button>
<span class="t-vh" role="status">{said ?? ''}</span>
