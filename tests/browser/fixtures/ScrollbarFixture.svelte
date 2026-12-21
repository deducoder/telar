<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	void theme;
</script>

<!-- A box that scrolls in a light .telar and in a dark one, and a row of pills that hides its bar, each with more than it can show. -->
{#each ['light', 'dark'] as mode (mode)}
	<div class="telar" data-theme={mode}>
		<div id="box-{mode}" style="height:80px;overflow-y:auto">
			{#each Array.from({ length: 12 }, (_, n) => n + 1) as line (line)}<p>Línea {line}</p>{/each}
		</div>
	</div>
{/each}
<div class="telar">
	<div id="pills" class="t-pills t-pills--scroll" style="width:200px">
		{#each ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis'] as name (name)}<button type="button" class="t-pill">{name}</button>{/each}
	</div>
</div>
