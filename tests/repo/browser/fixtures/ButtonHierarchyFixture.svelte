<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	// The four hierarchies in their two forms: the class of each one as text and as an icon
	const HIERARCHIES = {
		primary: { text: 't-btn--primary', icon: 't-iconbtn--primary' },
		tonal: { text: 't-btn--tonal', icon: '' },
		secondary: { text: 't-btn--secondary', icon: 't-iconbtn--secondary' },
		tertiary: { text: 't-btn--text', icon: 't-iconbtn--plain' }
	};
	const STATES = { rest: '', hover: 'is-hover', pressed: 'is-active' };
	const PLACES = ['page', 'card'];
</script>

{#snippet buttons(place: string)}
	{#each Object.entries(HIERARCHIES) as [name, { text, icon }] (name)}
		{#each Object.entries(STATES) as [state, modifier] (state)}
			<button type="button" id="{place}-{name}-text-{state}" class="t-btn {text} {modifier}">Guardar</button>
			<button type="button" id="{place}-{name}-icon-{state}" class="t-iconbtn {icon} {modifier}" aria-label="Agregar">+</button>
		{/each}
		<button type="button" id="{place}-{name}-text-small" class="t-btn {text} t-btn--small">Guardar</button>
		<button type="button" id="{place}-{name}-icon-large" class="t-iconbtn {icon} t-iconbtn--large" aria-label="Agregar">+</button>
		<button type="button" id="{place}-{name}-text-off" class="t-btn {text}" disabled>Guardar</button>
		<button type="button" id="{place}-{name}-icon-off" class="t-iconbtn {icon}" aria-label="Agregar" disabled>+</button>
	{/each}
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:400px;padding:16px">
	{#each PLACES as place (place)}
		<div class={place === 'card' ? 't-card' : ''} style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px">{@render buttons(place)}</div>
	{/each}
</div>
