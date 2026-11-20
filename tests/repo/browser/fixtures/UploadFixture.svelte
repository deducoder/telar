<script lang="ts">
	import Upload from '../../../../components/Upload.svelte';

	let { theme = 'light', centered = '' }: { theme?: string; centered?: string } = $props();
	const photo = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27%3E%3Crect width=%2740%27 height=%2740%27 fill=%27%23888%27/%3E%3C/svg%3E';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;height:600px">
	<div id="column" style="width:328px">
		<Upload
			image={photo}
			centered={centered === '1'}
			hint="PNG up to 2 MB"
			accept="image/*"
			emptyLabel="Add"
			editLabel="Edit"
			editAriaLabel="Edit photo"
			chooseAnotherLabel="Choose another"
			removeLabel="Remove"
			progressLabel="Uploading"
			rejectedText="Not accepted"
		/>
	</div>
</div>
