<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- No reset of the page: the boxes must size themselves. -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div id="column" style="width:280px">
		<input id="input" class="t-input" type="text" value="Text" />
		<textarea id="area" class="t-input" style="height:88px;padding:12px 16px"></textarea>
	</div>
</div>
<div id="outside" style="width:200px;padding:20px;border:2px solid #000"></div>
