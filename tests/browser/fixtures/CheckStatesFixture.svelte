<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const half = (node: HTMLInputElement) => void (node.indeterminate = true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;gap:16px">
		<input type="checkbox" class="t-check" id="half" aria-label="Half" use:half />
		<input type="checkbox" class="t-check" id="half-off" aria-label="Half off" disabled use:half />
		<input type="checkbox" class="t-check" id="on" aria-label="On" checked />
		<input type="checkbox" class="t-check" id="wrong" aria-label="Wrong" aria-invalid="true" />
		<input type="checkbox" class="t-check" id="wrong-on" aria-label="Wrong on" aria-invalid="true" checked />
	</div>
	<div class="t-group" id="plain"><label class="t-line"><span>Persona</span><input type="radio" class="t-radio" name="a" /></label></div>
	<div class="t-group is-error" id="error"><label class="t-line"><span>Persona</span><input type="radio" class="t-radio" name="b" /></label></div>
</div>
