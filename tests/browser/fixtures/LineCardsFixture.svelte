<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

{#snippet stepper(off = false)}
	<div class="t-stepper t-stepper--small">
		<button aria-label="Menos" disabled={off}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg></button>
		<output>2</output>
		<button aria-label="Más" disabled={off}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px">
	<div class="t-li-cards" id="cards">
		<div class="t-li t-li--edit" id="one"><span class="t-img t-img--thumb"></span><div class="t-li-b"><div class="t-li-r"><span class="t-li-t"><span>Elemento uno</span></span><span class="t-li-p">$60</span></div>{@render stepper()}</div></div>
		<div class="t-li t-li--edit" id="two"><span class="t-img t-img--thumb"></span><div class="t-li-b"><div class="t-li-r"><span class="t-li-t"><span>Elemento dos</span><small>Detalle breve</small></span><span class="t-li-p">$18</span></div>{@render stepper()}</div></div>
	</div>
	<!-- Each line next to the place it leaves when it is removed -->
	<div class="t-li-cards" id="places">
		{#each [['a', 'Elemento uno', ''], ['b', 'Elemento dos', 'Detalle breve'], ['c', 'Elemento con un nombre muy largo que no cabe en una línea', 'Un detalle también largo que tampoco cabe']] as [id, name, detail] (id)}
			{#each [false, true] as place (place)}
				<div class={place ? 't-li t-li--edit t-removed' : 't-li t-li--edit'} id={place ? `${id}-place` : id}>
					<span class="t-img t-img--thumb"></span>
					<div class="t-li-b"><div class="t-li-r"><span class="t-li-t"><span>{name}</span>{#if detail}<small>{detail}</small>{/if}</span><span class="t-li-p">$60</span></div>{@render stepper()}</div>
					{#if place}<button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo">Deshacer</button>{/if}
				</div>
			{/each}
		{/each}
	</div>
	<div class="t-li-cards" id="off-cards">
		<div class="t-li t-li--edit is-off" id="off"><span class="t-img t-img--thumb"></span><div class="t-li-b"><div class="t-li-r"><span class="t-li-t"><span>Elemento tres</span></span><span class="t-li-p">$42</span></div>{@render stepper(true)}</div></div>
	</div>
</div>
