<script lang="ts">
	import { pages, type ManualPage } from './pages';
	import { address, families, groups } from './routes';

	interface Props {
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		view?: 'light' | 'dark';
		/** Where it is drawn: `menu`, beside the page of a desktop, or `sheetmenu`, in the sheet of a phone. */
		class: 'menu' | 'sheetmenu';
	}

	let { current, view, class: place }: Props = $props();
</script>

{#snippet link(one: ManualPage)}
	<a href={address(one.path, view)} aria-current={one.path === current?.path ? 'page' : undefined}><span>{one.title}</span></a>
{/snippet}

<nav class="t-sidenav {place}" aria-label="Documentación">
	{#each groups as group (group)}
		<span class="t-sidenav-group">{group}</span>
		{#if group === 'Start'}
			{#each pages.filter((one) => one.group === group) as one (one.path)}
				{@render link(one)}
			{/each}
		{:else}
			{#each families[group] as family (family)}
				<span class="t-sidenav-group">{family}</span>
				{#each pages.filter((one) => one.group === group && one.family === family) as one (one.path)}
					{@render link(one)}
				{/each}
			{/each}
		{/if}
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
	/* The menu is shorter than its pages: they scroll, they are not squeezed */
	nav > :global(*) {
		flex: none;
	}
</style>
