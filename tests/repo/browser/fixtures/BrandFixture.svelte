<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const FB = 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<button type="button" class="t-iconbtn" id="btn" aria-label="Facebook de la tienda"><svg class="t-ico t-ico--brand" id="mark" viewBox="0 0 24 24" aria-hidden="true"><path d={FB} /></svg></button>
	<div class="t-line" style="margin-top:16px">
		<span class="t-icircle" id="circle"><svg class="t-ico t-ico--brand" id="lead" viewBox="0 0 24 24" aria-hidden="true"><path d={FB} /></svg></span>
		<span>Facebook</span>
	</div>
</div>
