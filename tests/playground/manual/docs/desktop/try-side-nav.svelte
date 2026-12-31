<script lang="ts">
	import SideNav from '../../../../../components/SideNav/SideNav.svelte';

	let { collapsed = false, ...props }: { collapsed?: boolean; [prop: string]: any } = $props();
</script>

<div style="height:100%;display:flex;justify-content:center;padding:16px 0;box-sizing:border-box">
	<SideNav bind:collapsed {...props} />
</div>
