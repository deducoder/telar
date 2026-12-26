<script lang="ts">
	// The route written by hand with its classes; `names` are its levels and the last one is the page, in a place of `room` pixels
	let { theme = 'light', names = 'Inicio|Proyectos|Contratos|Pagos', room = '700' }: { theme?: string; names?: string; room?: string } = $props();
	const levels = $derived(names.split('|'));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div id="room" style="width:{room}px">
		<nav class="t-crumbs" aria-label="Dónde estás">
			<ol>
				{#each levels as name, i (i)}
					{#if i === levels.length - 1}
						<li data-label={name}><span aria-current="page"><span>{name}</span></span></li>
					{:else}
						<li><a href="#{i}">{name}</a><span class="t-crumbs-sep" aria-hidden="true">/</span></li>
					{/if}
				{/each}
			</ol>
		</nav>
	</div>
</div>
