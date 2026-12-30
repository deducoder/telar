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
		/** Only the icon, next to what it copies. What it says is heard, not seen. */
		iconOnly?: boolean;
		/** `tonal` with its text and `text` with only its icon, when it is not said. */
		variant?: 'primary' | 'tonal' | 'secondary' | 'text';
		/** 40, also with only its icon; 32 on a computer. */
		small?: boolean;
		oncopy?: (value: string) => void;
		oncopyerror?: (value: string) => void;
	}

	let { value, label, copiedLabel = 'Copiado', errorLabel = 'No se copió', iconOnly = false, variant, small = false, oncopy, oncopyerror, ...rest }: Props = $props();

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const ICON_BUTTON = { primary: 't-iconbtn--primary', tonal: undefined, secondary: 't-iconbtn--secondary', text: 't-iconbtn--plain' };
	const SAID_FOR = 2000;
	const QUIET_FOR = 100;

	/** What it answers to a press, while it says it. */
	let answer = $state<'copied' | 'error'>();
	const said = $derived(answer && (answer === 'copied' ? copiedLabel : errorLabel));
	let timer: ReturnType<typeof setTimeout> | undefined;
	/** A screen reader hears only what changes: an answer that follows another leaves its place empty for a moment first. */
	let quiet = $state(false);
	let hearing: ReturnType<typeof setTimeout> | undefined;
	/** The last press: the answer of an older one, or one that arrives when the button is gone, is not shown nor heard. */
	let last = 0;
	$effect(() => () => {
		last = -1;
		clearTimeout(timer);
		clearTimeout(hearing);
	});

	function say(next: 'copied' | 'error') {
		clearTimeout(timer);
		clearTimeout(hearing);
		quiet = answer !== undefined;
		if (quiet) hearing = setTimeout(() => (quiet = false), QUIET_FOR);
		answer = next;
		timer = setTimeout(() => (answer = undefined), SAID_FOR);
	}

	async function copy(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		const text = value;
		const mine = ++last;
		// The product hears of each copy, also when the button is gone before its answer
		const told = { oncopy, oncopyerror };
		// From the place of the button: a dialog that keeps the focus inside it lets the old command work there
		// Copying nothing would empty the clipboard of the person
		const done = text !== '' && (await copyText(text, event.currentTarget.parentElement ?? document.body));
		if (mine === last) say(done ? 'copied' : 'error');
		(done ? told.oncopy : told.oncopyerror)?.(text);
	}
</script>

<!-- All that it can say is in its place from the start: the button is as wide as its longest text -->
{#snippet icon(size?: string)}
	<span class="t-swap" aria-hidden="true">
		<svg class={['t-ico', size, answer && 'is-out']} viewBox="0 -960 960 960"><path d={COPY} /></svg>
		<svg class={['t-ico', size, answer !== 'copied' && 'is-out']} viewBox="0 -960 960 960"><path d={CHECK} /></svg>
		<svg class={['t-ico', size, answer !== 'error' && 'is-out']} viewBox="0 -960 960 960"><path d={CLOSE} /></svg>
	</span>
{/snippet}

{#if iconOnly}
	<button type="button" {...rest} class={['t-iconbtn', ICON_BUTTON[variant ?? 'text'], small && 't-iconbtn--small']} aria-label={label} onclick={copy}>{@render icon()}</button>
{:else}
	<Button {...rest} variant={variant ?? 'tonal'} {small} aria-label={label} onclick={copy}>
		{@render icon('t-ico--20')}
		<span class="t-swap t-swap--text" aria-hidden="true">
			<span class={[answer && 'is-out']}>{label}</span>
			<span class={[answer !== 'copied' && 'is-out']}>{copiedLabel}</span>
			<span class={[answer !== 'error' && 'is-out']}>{errorLabel}</span>
		</span>
	</Button>
{/if}
<span class="t-vh" role="status">{quiet ? '' : (said ?? '')}</span>
