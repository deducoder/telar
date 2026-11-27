<script lang="ts">
	import { untrack } from 'svelte';
	import { icons } from '../icons';
	import { pages, type ManualPage } from './pages';
	import { address, families, home } from './routes';

	interface Props {
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		view?: 'light' | 'dark';
		/** Where it is drawn: `menu`, beside the page of a desktop, or `sheetmenu`, in the sheet of a phone. */
		class: 'menu' | 'sheetmenu';
	}

	let { current, view, class: place }: Props = $props();

	type Section = keyof typeof families;
	const sections = Object.keys(families) as Section[];
	const start = pages.find((one) => one.path === home)!;
	const uid = $props.id();
	// One section is open at most: the one of the page that is open, and Foundations on Start
	let shown = $state<Section | undefined>(untrack(() => (current && current.group !== 'Start' ? current.group : 'Foundations')));
	const toggle = (section: Section) => (shown = shown === section ? undefined : section);
</script>

{#snippet link(one: ManualPage)}
	<a href={address(one.path, view)} aria-current={one.path === current?.path ? 'page' : undefined}><span>{one.title}</span></a>
{/snippet}

<nav class="t-sidenav {place}" aria-label="Documentación">
	{@render link(start)}
	<!-- The pieces of Disclosure without the component: its fold moves what follows its own box, and here the headers and the pages are
	     children of the menu, so the headers can stay in view. A section opens and closes at once; only its chevron turns -->
	{#each sections as section (section)}
		<button type="button" class="t-disc" aria-expanded={shown === section} aria-controls="{uid}-{section}" onclick={() => toggle(section)}>
			<span class="t-disc-t">{section}{' '}<i>{pages.filter((one) => one.group === section).length}</i></span>
			<span class="t-disc-i">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icons.chevron} /></svg>
			</span>
		</button>
		<div id="{uid}-{section}" class="t-disc-body" style:display={shown === section ? undefined : 'none'}>
			{#each families[section] as family (family)}
				<span class="t-sidenav-group">{family}</span>
				{#each pages.filter((one) => one.group === section && one.family === family) as one (one.path)}
					{@render link(one)}
				{/each}
			{/each}
		</div>
	{/each}
</nav>

<style>
	.menu {
		position: sticky;
		top: 88px;
		align-self: start;
		width: 272px;
		max-height: calc(100dvh - 112px);
		overflow-y: auto;
	}
	/* In the sheet the menu has no box of its own */
	.sheetmenu {
		width: auto;
		padding: 0;
		background: none;
	}
	/* The pages of a section keep the arrangement of the menu: one under the other, 2 apart, none of them squeezed */
	nav :global(.t-disc-body) {
		gap: 2px;
	}
	nav > :global(*),
	nav :global(.t-disc-body > *) {
		flex: none;
	}
</style>
