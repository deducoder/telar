<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
</script>

<!-- The marks of a list of contents written by hand: beside a page, and in a sheet, where a phone shows it. -->
{#snippet list(id: string)}
	<nav id={id} class="t-contents" aria-label="Documentación">
		<a href="#start">Start</a>
		<div role="group" aria-labelledby="{id}-name">
			<span id="{id}-name" class="t-contents-group">Foundations</span>
			<button type="button" class="t-contents-head" aria-expanded="true">
				<span>Color</span>
				<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
			</button>
			<div class="t-contents-level">
				<a href="#brand" aria-current="page">Brand palette</a>
				<a href="#neutrals">UI neutrals</a>
				<a href="#long" style="width:180px">A page with a name too long for one line</a>
			</div>
			<button type="button" class="t-contents-head" aria-expanded="false">
				<span>Type</span>
				<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
			</button>
		</div>
		<div class="t-contents-head">
			<a href="#install">Install</a>
			<button type="button" class="t-contents-fold" aria-label="Páginas de Install" aria-expanded="false">
				<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
			</button>
		</div>
	</nav>
{/snippet}

<div class="telar" data-theme={theme}>
	<div style="width:272px">{@render list('page')}</div>
	<div class="t-sheet" style="position:static">{@render list('sheet')}</div>
</div>
