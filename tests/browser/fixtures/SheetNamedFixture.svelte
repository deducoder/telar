<script lang="ts">
	import { untrack } from 'svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// A sheet whose check has a name for a screen reader, with a section that has its own and one that has none. With `load`
	// the named section is open with the page, as at its address.
	// With `plain` the sheet has no such name.
	let { theme = 'light', load = '', plain = '' }: { theme?: string; load?: string; plain?: string } = $props();
	let outer = $state(true);
	let named = $state(untrack(() => !!load));
	let bare = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open={outer} title="Item" closeLabel="Close" doneLabel="Save" doneName={plain ? undefined : 'Save item'} onsubmit={() => {}}>
		<button type="button" class="t-btn" id="named" onclick={() => (named = true)}>Options</button>
		<button type="button" class="t-btn" id="bare" onclick={() => (bare = true)}>Notes</button>
		<Sheet bind:open={named} title="Options" closeLabel="Close" doneLabel="Done" doneName="Confirm options"><p>Options</p></Sheet>
		<Sheet bind:open={bare} title="Notes" closeLabel="Close" doneLabel="Done"><p>Notes</p></Sheet>
	</Sheet>
</div>
