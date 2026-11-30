<script lang="ts">
	import { createRawSnippet } from 'svelte';
	import Disclosure from '../../../../components/Disclosure/Disclosure.svelte';

	// `gap` is the space between the disclosure and what follows; `tokens` set to `none` leaves the motion tokens without value
	let { theme = 'light', open = '', gap = '16', tokens = '' }: { theme?: string; open?: string; gap?: string; tokens?: string } = $props();
	const body = createRawSnippet(() => ({
		render: () => '<div><p style="margin:0;height:120px">Older item one</p><p style="margin:0;height:60px">Older item two</p></div>'
	}));
</script>

<!-- What follows the disclosure inside its parent slides with it; the footer is outside the parent -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;{tokens === 'none' ? '--ease-fold:initial;--motion-base:initial' : ''}">
	<div id="group">
		<Disclosure title="Older items" count={2} open={open === '1'} children={body} />
		<p id="after-one" style="margin:{gap}px 0 0;height:40px">After one</p>
		<p id="after-two" style="margin:8px 0 0;height:40px">After two</p>
	</div>
	<p id="outside" style="margin:16px 0 0;height:40px">Outside</p>
</div>
