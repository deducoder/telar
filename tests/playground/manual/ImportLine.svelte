<script lang="ts">
	import { copyText } from '../../../components/shared/clipboard';
	import { icons } from '../icons';
	import { REPOSITORY } from './install';
	import { version } from './pages';

	/** How a component is imported, with its Copy button and its folder on GitHub, at the tag of the version the manual shows. */
	let { name }: { name: string } = $props();

	const line = $derived(`import ${name} from '@deducoder/telar/components/${name}.svelte';`);
	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	let copied = $state(false);
	let root = $state<HTMLElement>();
	async function copy() {
		if (!(await copyText(line, root!))) return;
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<div class="import" data-import bind:this={root}>
	<code>{line}</code>
	<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={copied ? 'Copiado' : 'Copiar'} onclick={copy}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={copied ? CHECK : COPY} /></svg>
	</button>
	<a class="t-iconbtn t-iconbtn--plain" href="{REPOSITORY}/tree/v{version}/components/{name}" target="_blank" rel="noopener" aria-label="{name} en GitHub">
		<svg class="t-ico" viewBox="0 0 16 16" aria-hidden="true"><path d={icons.github} /></svg>
	</a>
</div>

<style>
	/* Only the arrangement of Telar pieces: the line, cut where it does not fit, and its two actions */
	.import {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		padding: 8px 8px 8px 20px;
		border-radius: 16px;
		background: var(--surface-alt);
	}
	.import code {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font: 400 13px/20px var(--font-mono);
	}
</style>
