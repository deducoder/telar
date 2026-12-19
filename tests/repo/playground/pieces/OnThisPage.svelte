<script lang="ts" module>
	export const piece = {
		title: 'On this page',
		board: '10 Docs',
		states: [
			'Rail',
			'Row',
			'Bar',
			'Bar beside a rail',
			'Pills'
		],
		checks: {
			'Rail': 'nav.t-toc > .t-toc-h ~ a[aria-current="true"]',
			'Row': '.t-sheet nav.t-toc--sheet a[aria-current="true"]',
			'Bar': '.t-sheet nav.t-toc--sheet a[aria-current="true"]',
			'Bar beside a rail': 'nav.t-tocbar .t-tocbar-line > div.t-tocbar-name + .t-iconbtn + .t-iconbtn',
			'Pills': 'nav.t-pills--follow > a.t-pill.is-on[aria-current="true"]'
		},
		opens: {
			'Row': 'button.t-tocrow',
			'Bar': 'button.t-tocbar-name'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import OnThisPage from '../../../../components/OnThisPage/OnThisPage.svelte';

	// The headings of the page are the ones this gallery draws under each state: the list says which of them is on screen
	const rail = [
		{ id: 'piece-toc-rail-1', title: 'Introducción' },
		{ id: 'piece-toc-rail-2', title: 'Uso', sub: true },
		{ id: 'piece-toc-rail-3', title: 'Reglas' }
	];
	const bar = [
		{ id: 'piece-toc-bar-1', title: 'Introducción' },
		{ id: 'piece-toc-bar-2', title: 'Uso', sub: true },
		{ id: 'piece-toc-bar-3', title: 'Reglas' }
	];
	const railed = [
		{ id: 'piece-toc-railed-1', title: 'Introducción' },
		{ id: 'piece-toc-railed-2', title: 'Uso', sub: true },
		{ id: 'piece-toc-railed-3', title: 'Reglas' }
	];
	const position = (n: number, total: number) => `${n} de ${total}`;
	const pills = [
		{ id: 'piece-toc-pills-1', title: 'Introducción' },
		{ id: 'piece-toc-pills-2', title: 'Uso' },
		{ id: 'piece-toc-pills-3', title: 'Reglas' }
	];
	const row = [
		{ id: 'piece-toc-row-1', title: 'Introducción' },
		{ id: 'piece-toc-row-2', title: 'Uso', sub: true },
		{ id: 'piece-toc-row-3', title: 'Reglas' }
	];
</script>

<State name="Rail">
	<OnThisPage sections={rail} label="En esta página" closeLabel="Cerrar" />
	{#each rail as one (one.id)}<p class="t-help" id={one.id}>{one.title}</p>{/each}
</State>
<State name="Row">
	<OnThisPage sections={row} label="En esta página" closeLabel="Cerrar" compact />
	{#each row as one (one.id)}<p class="t-help" id={one.id}>{one.title}</p>{/each}
</State>
<State name="Bar">
	<OnThisPage sections={bar} label="En esta página" closeLabel="Cerrar" progress {position} previousLabel="Sección anterior" nextLabel="Sección siguiente" />
	{#each bar as one (one.id)}<p class="t-help" id={one.id}>{one.title}</p>{/each}
</State>
<State name="Bar beside a rail">
	<OnThisPage sections={railed} label="En esta página" closeLabel="Cerrar" progress rail {position} previousLabel="Sección anterior" nextLabel="Sección siguiente" />
	{#each railed as one (one.id)}<p class="t-help" id={one.id}>{one.title}</p>{/each}
</State>
<State name="Pills">
	<div style="padding:0 16px">
		<OnThisPage sections={pills} label="En esta página" closeLabel="Cerrar" pills address={false} />
		{#each pills as one (one.id)}<p class="t-help" id={one.id}>{one.title}</p>{/each}
	</div>
</State>
