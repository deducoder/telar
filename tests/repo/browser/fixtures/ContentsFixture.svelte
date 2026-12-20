<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
</script>

<!-- The marks of a list of contents written by hand: beside a page, and in a sheet, where a phone shows it. -->
{#snippet list(id: string)}
	<nav id={id} class="t-contents" aria-label="Documentación">
		<a href="#start">Start</a>
		<button type="button" class="t-contents-head" aria-expanded="true" style="--i:0;--n:3">
			<span>Foundations <i>3</i></span>
			<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
		</button>
		<div class="t-contents-level">
			<span class="t-contents-group">Color</span>
			<a href="#brand" aria-current="page">Brand palette</a>
			<a href="#neutrals">UI neutrals</a>
			<a href="#long" style="width:180px">A page with a name too long for one line</a>
		</div>
		<button type="button" class="t-contents-head" aria-expanded="false" style="--i:1;--n:3">
			<span>Components <i>2</i></span>
			<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
		</button>
		<div class="t-contents-head" style="--i:2;--n:3">
			<a href="#install">Install <i>2</i></a>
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
