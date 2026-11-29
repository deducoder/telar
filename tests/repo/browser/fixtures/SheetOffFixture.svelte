<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let off = $state(true);
	const w = window as unknown as { __sent: string[]; __enable: () => void };
	w.__sent = [];
	w.__enable = () => (off = false);
	// Where the browser would send each submit, kept here so the page stays: the sheet has no `onsubmit`, so its submit is the native one
	$effect(() => {
		const keep = (event: SubmitEvent) => {
			event.preventDefault();
			const by = event.submitter as HTMLButtonElement;
			const to = by.getAttribute('formaction') ?? (event.target as HTMLFormElement).getAttribute('action');
			w.__sent.push(`${by.getAttribute('aria-label') ?? by.textContent} ${to}`);
		};
		window.addEventListener('submit', keep, true);
		return () => window.removeEventListener('submit', keep, true);
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" doneLabel="Save" doneDisabled={off} formaction="/save" formmethod="post">
		<input id="name" class="t-input" type="text" name="name" aria-label="Name" required />
		<button type="submit" class="t-btn t-btn--secondary">Preview</button>
		<button type="submit" class="t-btn t-btn--destructive" formaction="/remove" formnovalidate>Remove</button>
	</Sheet>
</div>
