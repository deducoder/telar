<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<div class="t-seg" id="buttons">
		<button type="button" aria-pressed="true">One</button>
		<button type="button" aria-pressed="false" id="buttons-off">Two</button>
		<button type="button" aria-pressed="false" disabled id="buttons-disabled">Three</button>
	</div>
	<div class="t-seg" id="links">
		<a href="#one" aria-current="page">One</a>
		<a href="#two" id="links-off">Two</a>
	</div>
	<div class="t-seg" id="slide" style="--segs:2;--shown:0">
		<span class="t-seg-ind"></span>
		<button type="button" aria-pressed="true">One</button>
		<button type="button" aria-pressed="false" id="slide-off">Two</button>
	</div>
	<div class="t-seg t-seg--icons" id="icons">
		<button type="button" aria-pressed="true" aria-label="One">1</button>
		<button type="button" aria-pressed="false" aria-label="Two" id="icons-off">2</button>
	</div>
	<div>
		<div class="t-seg" role="tablist" aria-label="Tabs" id="tabs">
			<button type="button" role="tab" id="tabs-on" aria-controls="panel" aria-selected="true">One</button>
			<button type="button" role="tab" id="tabs-off" aria-controls="panel" aria-selected="false" tabindex="-1">Two</button>
		</div>
		<div class="t-tabs-panel" role="tabpanel" id="panel" aria-labelledby="tabs-on" tabindex="0">Content</div>
	</div>
	<div class="t-group" id="inside">
		<div class="t-seg">
			<button type="button" aria-pressed="true">One</button>
			<button type="button" aria-pressed="false" id="inside-off">Two</button>
		</div>
	</div>
</div>
