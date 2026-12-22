<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;flex-direction:column;align-items:flex-start;gap:16px">
	<a id="link-text" class="t-btn t-btn--text t-btn--danger" href="#link-text">Delete</a>
	<a id="link-primary" class="t-btn t-btn--primary" href="#link-primary">Save</a>
	<a id="link-icon" class="t-iconbtn" href="#link-icon" aria-label="History">+</a>
	<button type="button" id="button" class="t-btn t-btn--text t-btn--danger">Delete</button>
	<button type="button" id="icon-button" class="t-iconbtn" aria-label="Add">+</button>
	<a id="row" class="t-row" href="#row">Row</a>
	<a id="text-link" class="t-link" href="#text-link">Terms</a>
	<a id="plain" href="#plain">Plain</a>
	<a id="row-out" class="t-row" href="https://example.com/row">Row elsewhere</a>
	<a id="text-link-out" class="t-link" href="https://example.com/terms">Terms elsewhere</a>
</div>
