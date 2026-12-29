<script lang="ts">
	import FileUpload, { type FileItem } from '../../../../../components/FileUpload/FileUpload.svelte';

	const papers = $state<{ label: string; files: FileItem[]; refused: string }[]>([
		{ label: 'Identificación', files: [{ name: 'Identificación.pdf' }], refused: '' },
		{ label: 'Recibo de luz', files: [{ name: 'Recibo de luz.pdf', error: 'No se subió.' }], refused: '' },
		{ label: 'Contrato', files: [], refused: '' }
	]);
</script>

<div class="t-group">
	{#each papers as paper (paper.label)}
		{@const [file] = paper.files}
		<div class="t-line">
			<span>{paper.label} <small>{paper.refused || file?.error || (file ? 'Listo' : 'PDF, hasta 5 MB.')}</small></span>
			<FileUpload
				compact
				label={paper.label}
				hint="PDF, hasta 5 MB."
				accept="application/pdf"
				maxBytes={5_000_000}
				bind:files={paper.files}
				onselect={() => (paper.refused = '')}
				onreject={(message) => (paper.refused = message)}
				onretry={(item) => (item.error = undefined)}
			/>
		</div>
	{/each}
</div>
