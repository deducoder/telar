<script lang="ts">
	import { deprecated } from '../deprecated';

	/** A component that renamed `text` to `label`: the old name keeps working for one version. */
	interface Props {
		label?: string;
		text?: string;
	}
	let { label, text }: Props = $props();

	$effect(() => {
		if (text !== undefined) deprecated({ component: 'Example', name: 'text', replacement: 'label', removedIn: '0.10.0' });
	});
</script>

<p>{label ?? text}</p>
