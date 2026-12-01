<script lang="ts">
	import '../shared/hold.js';
	import { tick } from 'svelte';
	import { highlight } from './code-highlight';

	type Version = 'svelte' | 'html';

	interface Props {
		/** The code of the example as a Svelte component. */
		svelte?: string;
		/** The same example as the HTML it draws. With both, the head offers the tabs; with one, it shows that one. */
		html?: string;
		/** The name of the file, as the product would save the code. */
		file: string;
		/** What the code is, in words ("Componente OptionGroup", "Solo clases"). */
		kind?: string;
		/** The name of the code for a screen reader. */
		label: string;
		copyLabel: string;
		/** What the head says for 2 s after copying. */
		copiedLabel: string;
		/** For a phone: no kind, narrower line numbers. */
		compact?: boolean;
		/** The version that shows. */
		tab?: Version;
		oncopy?: (code: string, tab: Version) => void;
		oncopyerror?: (code: string, tab: Version) => void;
	}

	let { svelte, html, file, kind, label, copyLabel, copiedLabel, compact = false, tab = $bindable('svelte'), oncopy, oncopyerror }: Props = $props();

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const NAMES: Record<Version, string> = { svelte: 'Svelte', html: 'HTML' };
	const COPIED_FOR = 2000;

	const uid = $props.id();
	const versions = $derived((['svelte', 'html'] as const).filter((one) => (one === 'svelte' ? svelte : html) !== undefined));
	const shown = $derived<Version>(versions.includes(tab) ? tab : (versions[0] ?? 'svelte'));
	const code = $derived((shown === 'svelte' ? svelte : html) ?? '');
	const lines = $derived(highlight(code));

	let root: HTMLElement;
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	/** Copy with the old command, for a page the browser does not give the clipboard (an address that is not secure). */
	function legacy(text: string): boolean {
		const field = document.createElement('textarea');
		field.value = text;
		field.readOnly = true;
		field.setAttribute('aria-hidden', 'true');
		field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
		const focused = document.activeElement as HTMLElement | null;
		root.append(field);
		try {
			field.focus();
			field.select();
			return document.execCommand('copy');
		} catch {
			return false;
		} finally {
			field.remove();
			focused?.focus?.();
		}
	}

	async function copy() {
		const [text, which] = [code, shown];
		let done = false;
		try {
			await navigator.clipboard.writeText(text);
			done = true;
		} catch {
			done = legacy(text);
		}
		if (!done) return oncopyerror?.(text, which);
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), COPIED_FOR);
		oncopy?.(text, which);
	}

	async function move(event: KeyboardEvent) {
		const at = versions.indexOf(shown);
		const to = { ArrowRight: (at + 1) % versions.length, ArrowLeft: (at - 1 + versions.length) % versions.length, Home: 0, End: versions.length - 1 }[event.key];
		if (to === undefined) return;
		event.preventDefault();
		tab = versions[to];
		await tick();
		root.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
	}

	$effect(() => () => clearTimeout(timer));
</script>

<div class="t-codeblock" class:t-codeblock--compact={compact} bind:this={root}>
	<div class="t-codeblock-head">
		{#if versions.length > 1}
			<div class="t-codeblock-tabs" role="tablist">
				{#each versions as version (version)}
					<button
						type="button"
						role="tab"
						id="{uid}-{version}"
						aria-selected={shown === version}
						aria-controls="{uid}-code"
						tabindex={shown === version ? 0 : -1}
						onclick={() => (tab = version)}
						onkeydown={move}>{NAMES[version]}</button
					>
				{/each}
			</div>
		{/if}
		<div class="t-codeblock-title">
			<span class="t-codeblock-file">{file}</span>
			{#if kind !== undefined}<span class="t-codeblock-kind">{kind}</span>{/if}
			{#if copied}<span class="t-codeblock-copied" role="status">{copiedLabel}</span>{/if}
		</div>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={copyLabel} onclick={copy}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={copied ? CHECK : COPY} /></svg>
		</button>
	</div>
	<pre id="{uid}-code" tabindex="0" aria-label={label} {...versions.length > 1 ? { role: 'tabpanel', 'aria-labelledby': `${uid}-${shown}` } : { role: 'region' }}><code>{#each lines as tokens, index}<span class="ln"><i aria-hidden="true">{index + 1}</i>{#each tokens as token}{#if token.kind}<span class="t-sx-{token.kind}">{token.text}</span>{:else}{token.text}{/if}{/each}</span>{/each}</code></pre>
</div>
