<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<a id="row" class="t-row" href="#row">Link row</a>
	<a id="photo" class="t-card--photo" href="#photo" style="min-height:96px">Photo card</a>
	<button type="button" id="choice" class="t-choice">Choice</button>
	<button type="button" id="pill" class="t-pill">Pill</button>
	<button type="button" id="tile" class="t-tile">Tile</button>
	<button type="button" id="upload" class="t-upload">Upload</button>
	<button type="button" id="iconbtn" class="t-iconbtn" aria-label="Icon">+</button>
	<button type="button" id="swatch" class="t-swatch" aria-label="Swatch"></button>
	<button type="button" id="fieldbtn" class="t-fieldbtn">Show</button>
	<button type="button" id="notice" class="t-notice t-notice--action">Notice</button>
</div>
