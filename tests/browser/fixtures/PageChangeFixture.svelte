<script lang="ts">
	import { tick } from 'svelte';
	import TabScreen from '../../../components/TabScreen/TabScreen.svelte';
	import HeadPill from '../../../components/HeadPill/HeadPill.svelte';
	import { changePage } from '../../../components/shared/page-change';

	/**
	 * `start` is the tab it opens on; `novt` takes view transitions away from the browser, as one that has none; `wait` is how long a page
	 * takes to load, in milliseconds; `fail` makes every navigation stop before it completes; `long` makes the page taller than the screen;
	 * `list` gives the actions as a list, and Elementos three, so one that Inicio has in view is in its menu.
	 */
	let { theme = 'light', start = 'Inicio', novt = '', wait = '0', fail = '', long = '', list = '' }: { theme?: string; start?: string; novt?: string; wait?: string; fail?: string; long?: string; list?: string } = $props();
	history.replaceState(null, '', `#${start}`);
	if (novt) Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true });

	const SCAN = 'M80-680v-200h200v80H160v120H80Zm0 600v-200h80v120h120v80H80Zm600 0v-80h120v-120h80v200H680Zm120-600v-120H680v-80h200v200h-80Z';
	const TUNE = 'M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Z';
	const BOX = 'M200-200h560v-560H200v560Z';
	// Inicio has two actions, Elementos one that Inicio also has, Cuenta none
	const places = [
		{ label: 'Inicio', actions: [{ label: 'Escanear', icon: SCAN }, { label: 'Filtrar', icon: TUNE }] },
		{ label: 'Elementos', actions: [{ label: 'Escanear', icon: SCAN }] },
		{ label: 'Cuenta', actions: [] }
	];
	const lists = [places[0].actions, [places[0].actions[0], { label: 'Compartir', icon: BOX }, places[0].actions[1]], []];
	const tabs = places.map(({ label }) => ({ href: `#${label}`, label, icon: BOX }));
	const at = () => Math.max(0, places.findIndex(({ label }) => `#${label}` === decodeURIComponent(location.hash)));
	let current = $state(at());

	// The router of the fixture, as a product's: it loads the page, then changes it inside changePage once the old one has been seen,
	// and the new page opens at its top
	async function go() {
		const to = { url: new URL(location.href) };
		// fixed wait: how long the product takes
		await new Promise((done) => setTimeout(done, Number(wait)));
		let done!: () => void, stop!: (reason: Error) => void;
		const complete = new Promise<void>((resolve, reject) => ((done = resolve), (stop = reject)));
		await changePage({ complete, to });
		if (fail) return stop(new Error('The navigation was cancelled'));
		current = at();
		await tick();
		scrollTo(0, 0);
		done();
	}
</script>

<svelte:window onhashchange={go} />

<!-- Two actions go in a pill; one alone is a round icon button of the same veil, as a product writes them -->
{#snippet pill()}
	{@const actions = places[current].actions}
	{#if actions.length > 1}<HeadPill label="Acciones de la página">{#each actions as { label, icon } (label)}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={label}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg></button>{/each}</HeadPill>{:else if actions.length}<button type="button" class="t-iconbtn" aria-label={actions[0].label}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={actions[0].icon} /></svg></button>{/if}
{/snippet}

<div class="telar" data-theme={theme}>
	<TabScreen title={places[current].label} actions={list ? lists[current] : pill} {tabs} {current} label="Principal">
		<p id="here">Estás en {places[current].label}.</p>
		<a id="link" class="t-link" href="#Cuenta">Ir a tu cuenta</a>
		{#if long}<div style="height:3000px"></div>{/if}
	</TabScreen>
</div>
