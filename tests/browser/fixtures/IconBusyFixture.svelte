<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;gap:24px">
	<button type="button" id="icon" class="t-iconbtn t-iconbtn--primary" aria-label="Save">+</button>
	<button type="button" id="icon-busy" class="t-iconbtn t-iconbtn--primary is-busy" aria-busy="true" aria-disabled="true" aria-label="Save"><span class="t-spin" aria-hidden="true"></span></button>
</div>
