<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Steps from '../../../../../components/Steps/Steps.svelte';

	let { steps, ...props }: { steps?: ComponentProps<typeof Steps>['steps']; [prop: string]: any } = $props();
</script>

<Steps steps={steps!} {...props} />
