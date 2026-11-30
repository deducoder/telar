<script>
	import OnThisPage from '../../../../../../components/OnThisPage/OnThisPage.svelte';

	const sections = [
		{ id: 'ejemplo-introduccion', title: 'Introducción' },
		{ id: 'ejemplo-instalacion', title: 'Instalación', sub: true },
		{ id: 'ejemplo-uso', title: 'Uso' },
		{ id: 'ejemplo-reglas', title: 'Reglas' },
		{ id: 'ejemplo-preguntas', title: 'Preguntas frecuentes antes de publicar' }
	];
	const position = (n, total) => `${n} de ${total}`;
</script>

<div class="panel">
	<OnThisPage {sections} label="En esta página" closeLabel="Cerrar" progress {position} previousLabel="Sección anterior" nextLabel="Sección siguiente" address={false} />
	<div class="text">
		{#each sections as section (section.id)}
			<h4 id={section.id}>{section.title}</h4>
			<p>El texto de esta sección. Al desplazar el recuadro, la barra dice en cuál vas y cuánto llevas.</p>
		{/each}
	</div>
</div>

<style>
	.panel {
		border: 1px solid var(--line);
		border-radius: 0 0 var(--radius-card) var(--radius-card);
		background: var(--surface);
	}
	.text {
		height: 320px;
		overflow-y: auto;
		padding: 0 16px;
		border-radius: 0 0 var(--radius-card) var(--radius-card);
	}
	h4 {
		margin: 0;
		padding-top: 8px;
		font: 500 17px/24px var(--font-text);
		scroll-margin-top: 0;
	}
	p {
		margin: 8px 0 0;
		min-height: 140px;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
</style>
