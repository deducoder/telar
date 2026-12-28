<script lang="ts">
	import AvatarGroup from '../../../../../components/AvatarGroup/AvatarGroup.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<AvatarGroup {...props} />
