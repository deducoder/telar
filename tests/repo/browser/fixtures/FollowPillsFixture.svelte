<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	const sections = ['Destacados', 'Sección uno', 'Sección dos', 'Sección tres', 'Sección cuatro'];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:0 16px">
	<h1 style="margin:0;padding:24px 0">Colección</h1>
	<nav class="t-pills--scroll t-pills--follow" aria-label="En esta página">
		{#each sections as section, index (section)}<a class="t-pill" class:is-on={index === 0} aria-current={index === 0 ? 'true' : undefined} href="#s{index}">{section}</a>{/each}
	</nav>
	{#each sections as section, index (section)}
		<section id="s{index}" style="scroll-margin-top:60px">
			<h2 style="margin:0;padding:16px 0">{section}</h2>
			<div data-block style="height:600px;background:var(--accent)"></div>
		</section>
	{/each}
</div>
