<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;gap:24px">
	<button type="button" id="text" class="t-btn t-btn--primary">Save</button>
	<button type="button" id="icon" class="t-iconbtn t-iconbtn--primary" aria-label="Add">+</button>
	<button type="button" id="icon-active" class="t-iconbtn t-iconbtn--primary is-active" aria-label="Add">+</button>
	<button type="button" id="text-active" class="t-btn t-btn--primary is-active">Save</button>
	<button type="button" id="text-off" class="t-btn t-btn--primary is-disabled">Save</button>
	<button type="button" id="icon-off" class="t-iconbtn t-iconbtn--primary is-disabled" aria-disabled="true" aria-label="Add">+</button>
	<button type="button" id="icon-off-active" class="t-iconbtn t-iconbtn--primary is-disabled is-active is-hover" aria-disabled="true" aria-label="Add">+</button>
	<button type="button" id="icon-native-off" class="t-iconbtn t-iconbtn--primary" aria-label="Add" disabled>+</button>
</div>
