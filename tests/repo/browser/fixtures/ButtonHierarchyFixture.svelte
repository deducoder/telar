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
	// The red ones: the destructive text button and the danger one, as text and as an icon
	const RED = {
		destructive: 't-btn t-btn--destructive',
		'text-danger': 't-btn t-btn--text t-btn--danger',
		'icon-danger': 't-iconbtn t-iconbtn--danger',
		'plain-danger': 't-iconbtn t-iconbtn--plain t-iconbtn--danger'
	};
	const FLOAT = { text: 't-btn t-btn--float', icon: 't-iconbtn t-iconbtn--float' };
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
	<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px">
		{#each Object.entries(RED) as [name, modifier] (name)}
			<button type="button" id="red-{name}-rest" class={modifier} aria-label="Eliminar">Eliminar</button>
			<button type="button" id="red-{name}-off" class={modifier} aria-label="Eliminar" disabled>Eliminar</button>
		{/each}
		{#each Object.entries(FLOAT) as [name, modifier] (name)}
			<button type="button" id="float-{name}-rest" class={modifier} aria-label="Agregar">+</button>
			<button type="button" id="float-{name}-off" class={modifier} aria-label="Agregar" disabled>+</button>
		{/each}
	</div>
	<!-- Inside the elevated surfaces, where the fill of a control steps toward the background -->
	{#each ['t-menu', 't-header--float', 't-tabbar'] as lift (lift)}
		<div class={lift} style="position:static;display:flex;flex-wrap:wrap;gap:8px;align-items:center;height:auto;margin-bottom:16px">
			<button type="button" id="{lift}-primary-icon" class="t-iconbtn t-iconbtn--primary t-iconbtn--large" aria-label="Agregar">+</button>
			<button type="button" id="{lift}-solid-icon" class="t-iconbtn t-iconbtn--solid" aria-label="Agregar">+</button>
			<button type="button" id="{lift}-tertiary-icon" class="t-iconbtn t-iconbtn--plain" aria-label="Agregar">+</button>
			{#each Object.entries(STATES) as [state, modifier] (state)}
				<button type="button" id="{lift}-tonal-text-{state}" class="t-btn t-btn--tonal {modifier}">Guardar</button>
				<button type="button" id="{lift}-tonal-icon-{state}" class="t-iconbtn {modifier}" aria-label="Agregar">+</button>
			{/each}
		</div>
	{/each}
	{#each PLACES as place (place)}
		<div class={place === 'card' ? 't-card' : ''} style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px">{@render buttons(place)}</div>
	{/each}
</div>
