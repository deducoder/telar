<script lang="ts">
	import HoldMenu from '../../../../components/HoldMenu/HoldMenu.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let pressed = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;display:flex;flex-direction:column;gap:16px">
	<a id="row-out" class="t-row" href="https://example.com/item"><span>Another site</span></a>
	<div id="card-out" class="t-card t-card--photo t-card--sell" style="width:180px">
		<a class="t-card-ph" href="https://example.com/card"><span class="ph t-img"></span></a>
		<h4><a href="https://example.com/card">Card</a></h4>
		<div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b></span></div>
	</div>
	<div><a id="button-out" class="t-btn t-btn--primary" href="https://wa.me/520000000000">Write</a></div>
	<p>Read the <a id="text-out" class="t-link t-link--inline" href="https://example.com/terms">terms</a> of the service.</p>
	<a id="phone" class="t-row" href="tel:+52%20555%20000%200000"><span>Call</span></a>
	<a id="row-app" class="t-row" href="#item"><span>An item of the app</span></a>
	<a id="row-app-full" class="t-row" href="/item"><span>An item of the app by its path</span></a>
	<a id="kept" class="t-row" href="https://example.com/kept" data-hold="menu"><span>Kept by the product</span></a>
	<button id="other" type="button" class="t-btn t-btn--secondary" onclick={() => pressed++}>Other {pressed}</button>
	<HoldMenu label="Link" openLabel="Open" copyLabel="Copy link" shareLabel="Share" copiedLabel="Link copied" copyFailedLabel="Could not copy the link" />
</div>
