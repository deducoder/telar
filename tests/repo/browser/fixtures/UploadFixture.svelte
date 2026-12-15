<script lang="ts">
	import Upload from '../../../../components/Upload/Upload.svelte';

	// `href` takes the box with a photo to a page of the product to change it; `long` gives a help and an error of two lines
	let { theme = 'light', centered = '', round = '', large = '', state = 'filled', href = '', long = '' }: { theme?: string; centered?: string; round?: string; large?: string; state?: string; href?: string; long?: string } = $props();
	const photo = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27%3E%3Crect width=%2740%27 height=%2740%27 fill=%27%23888%27/%3E%3C/svg%3E';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;height:600px">
	<div id="column" style="width:328px">
		<Upload
			image={state === 'empty' || state === 'error' ? undefined : photo}
			progress={state === 'busy' ? 40 : undefined}
			error={state === 'error' ? (long ? 'No se pudo subir la foto porque la conexión se cortó. Intenta de nuevo.' : 'No cargó') : ''}
			round={round === '1'}
			large={large === '1'}
			retryLabel="Reintentar"
			centered={centered === '1'}
			href={href || undefined}
			hint={long ? 'PNG o JPG, hasta 2 MB. Se ve en tu carta, en tus pedidos y al compartir el producto.' : 'PNG up to 2 MB'}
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
