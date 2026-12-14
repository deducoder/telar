<script lang="ts" module>
	export const piece = {
		title: 'Photo card that sells',
		board: '05d Photo cards',
		states: [
			'Default',
			'With promotion',
			'Unavailable',
			'Long name',
			'Grid',
			'Wide',
			'Description',
			'Featured row',
			'Small horizontal',
			'Featured horizontal',
			'Linked'
		],
		checks: {
			'Default': '.t-card--sell .t-card-foot-sell .t-card-price b',
			'With promotion': '.t-card-tag .t-badge--accent',
			'Unavailable': '.t-card-price.is-off',
			'Long name': '.t-card--sell h4',
			'Grid': '.t-card--sell .t-card-tag',
			'Wide': '.t-card--wide > .t-card-plate > .t-card-foot-sell > .t-iconbtn--primary',
			'Description': '.t-card--sell > .t-card-desc',
			'Featured row': '.t-cardrow > .t-card--feature',
			'Small horizontal': '.t-card--side.t-card--side-sm > .t-card-b > .t-card-desc',
			'Featured horizontal': '.t-cardrow--full > .t-card--side + .t-card--side',
			'Linked': '.t-card--sell > a.t-card-ph + h4 > a'
		}
	};
</script>

<script lang="ts">
	import CardRow from '../../../../components/CardRow/CardRow.svelte';
	import PageDots from '../../../../components/PageDots/PageDots.svelte';
	import State from '../State.svelte';

	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const featured = [
		{ name: 'Elemento destacado uno', desc: 'Descripción breve del elemento', price: '$48', tag: '−20%' },
		{ name: 'Elemento destacado dos', desc: 'Descripción breve del elemento', price: '$52' },
		{ name: 'Elemento tres', desc: 'Descripción breve', price: '$40' },
		{ name: 'Elemento cuatro', desc: 'Descripción breve', price: '$36' }
	];
</script>

<State name="Default"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento uno</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="With promotion"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span><h4>Elemento uno</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b><s>$120</s></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Unavailable"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted">No disponible</span></span></span><h4>Elemento dos</h4><div class="t-card-foot-sell"><span class="t-card-price is-off"><b>$150</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Long name"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento con nombre largo que ocupa más de una línea en la tarjeta</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Grid"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px"><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento con nombre largo que ocupa más de una línea</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento dos</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$35</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span><h4>Elemento tres</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b><s>$60</s></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted">No disponible</span></span></span><h4>Elemento cuatro</h4><div class="t-card-foot-sell"><span class="t-card-price is-off"><b>$25</b></span></div></div></div></State>
<State name="Wide"><div style="display:flex;flex-direction:column;gap:8px"><div class="t-sechead"><h3>Por tiempo limitado</h3><span>Hasta las 17:00</span></div><div class="t-card t-card--photo t-card--sell t-card--wide"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-plate"><h4>Elemento destacado</h4><p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div></div></div></State>
<State name="Description"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento uno</h4><p class="t-card-desc">Descripción del elemento que se corta en un renglón</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Featured row">
	<div style="display:flex;flex-direction:column;gap:16px">
		<div class="t-sechead"><h3>Destacados</h3></div>
		<CardRow label="Destacados">
			{#each featured as item (item.name)}
				<div class="t-card t-card--photo t-card--sell t-card--feature"><span class="t-card-ph"><span class="ph t-img"></span>{#if item.tag}<span class="t-card-tag"><span class="t-badge t-badge--accent">{item.tag}</span></span>{/if}</span><h4>{item.name}</h4><p class="t-card-desc">{item.desc}</p><div class="t-card-foot-sell"><span class="t-card-price"><b>{item.price}</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div>
			{/each}
		</CardRow>
	</div>
</State>
<State name="Small horizontal"><div style="display:flex;flex-direction:column;gap:16px"><div class="t-card t-card--photo t-card--sell t-card--side t-card--side-sm"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-b"><h4>Elemento uno</h4><p class="t-card-desc">Descripción breve</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div></div><div class="t-card t-card--photo t-card--sell t-card--side t-card--side-sm"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-b"><h4>Elemento con un nombre largo que se corta</h4><p class="t-card-desc">Descripción larga que se corta antes del botón</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$62</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div></div></div></State>
<State name="Featured horizontal"><CardRow label="Destacados" full><div class="t-card t-card--photo t-card--sell t-card--side"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-b"><h4>Elemento destacado uno</h4><p class="t-card-desc">Descripción breve del elemento</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div></div><div class="t-card t-card--photo t-card--sell t-card--side"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-b"><h4>Elemento destacado dos</h4><p class="t-card-desc">Descripción breve del elemento</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$90</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div></div></CardRow><PageDots count={2} position={(n, total) => `${n} de ${total}`} /></State>
<State name="Linked"><div class="t-card t-card--photo t-card--sell" style="width:180px"><a class="t-card-ph" href="#elemento-uno"><span class="ph t-img"></span></a><h4><a href="#elemento-uno">Elemento uno</a></h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
