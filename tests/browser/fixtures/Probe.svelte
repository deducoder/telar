<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	// What a finger or a mouse did on the pad, as `type:pointerType`, for the tests to read.
	const events: string[] = ((window as unknown as { __events: string[] }).__events = []);
	const record = (event: PointerEvent) => events.push(`${event.type}:${event.pointerType}`);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:100px 16px 800px">
	<button type="button" id="probe-button" class="t-btn t-btn--primary">Probe</button>
	<div
		id="pad"
		style="height:160px;margin-top:16px;background:var(--surface-alt);touch-action:none"
		onpointerdown={record}
		onpointermove={record}
		onpointerup={record}
	></div>
	<div id="marker" style="margin-top:1200px;height:40px;background:var(--accent)"></div>
</div>
