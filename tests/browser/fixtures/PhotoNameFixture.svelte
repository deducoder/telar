<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const LONG = 'Pastel de tres leches con fresas, crema batida y un toque de canela de la casa';
</script>

{#snippet add()}<button type="button" class="t-btn t-btn--primary t-btn--sm">Agregar</button>{/snippet}
{#snippet card(id: string, form: string, photo: boolean, name: string)}
	<div class="t-card t-card--photo t-card--sell {form}" {id} style={form.includes('wide') ? 'width:358px' : undefined}>
		<span class="t-card-ph">
			{#if photo}<span class="ph t-img"></span>{:else}<span class="ph t-img t-img--empty"><span class="t-img-name" aria-hidden="true">{name}</span></span>{/if}
		</span>
		{#if form.includes('side')}
			<div class="t-card-b"><h4>{name}</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span>{@render add()}</div></div>
		{:else if form.includes('wide')}
			<div class="t-card-plate"><h4>{name}</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span>{@render add()}</div></div>
		{:else}
			<h4>{name}</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span>{@render add()}</div>
		{/if}
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;width:390px;box-sizing:border-box">
	<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		{@render card('v-photo', '', true, 'Café de olla')}
		{@render card('v', '', false, 'Café de olla')}
	</div>
	<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		{@render card('v-long', '', false, LONG)}
	</div>
	{@render card('s-photo', 't-card--side', true, 'Café de olla')}
	{@render card('s', 't-card--side', false, 'Café de olla')}
	{@render card('ss-photo', 't-card--side t-card--side-sm', true, 'Café de olla')}
	{@render card('ss', 't-card--side t-card--side-sm', false, 'Café de olla')}
	{@render card('w-photo', 't-card--wide', true, 'Café de olla')}
	{@render card('w', 't-card--wide', false, 'Café de olla')}
</div>
