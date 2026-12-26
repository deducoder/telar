<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	// Each pair in a box of the same width, so what decides whether it stacks is what its buttons say and never the screen.
	const PAIRS: Record<string, [string, string][]> = {
		short: [['t-btn--secondary', 'Rechazar'], ['t-btn--primary', 'Aceptar']],
		long: [['t-btn--secondary', 'Volver a la lista'], ['t-btn--primary', 'Confirmar y enviar el pedido']],
		one: [['t-btn--primary', 'Lista']],
		'text-short': [['t-btn--text', 'Ahora no'], ['t-btn--primary', 'Continuar']],
		'text-long': [['t-btn--text', 'Prefiero hacerlo después'], ['t-btn--primary', 'Continuar con mi cuenta']],
		'text-hover': [['t-btn--text is-hover', 'Ahora no'], ['t-btn--primary', 'Continuar']],
		'text-pressed': [['t-btn--text is-active', 'Ahora no'], ['t-btn--primary', 'Continuar']],
		'too-long': [['t-btn--secondary', 'Conservar la sección con sus elementos'], ['t-btn--destructive', 'Eliminar la sección para siempre y también sus elementos']],
		'too-long-text': [['t-btn--text', 'Conservar'], ['t-btn--primary', 'Eliminar la sección para siempre y también sus elementos']],
		'too-long-one': [['t-btn--primary', 'Eliminar la sección para siempre y también sus elementos']],
		'too-long-word': [['t-btn--secondary', 'Volver'], ['t-btn--primary', 'Supercalifragilisticoespialidosamente-electroencefalografista']],
		'too-long-small': [['t-btn--text t-btn--small', 'Llamar'], ['t-btn--text t-btn--small', 'Ver la ubicación de la sucursal en el mapa de la ciudad']],
		'small-short': [['t-btn--text t-btn--small', 'Llamar'], ['t-btn--text t-btn--small', 'Ver ubicación']]
	};
</script>

<div class="telar" data-theme={theme} style="padding:8px">
	{#each Object.entries(PAIRS) as [name, buttons] (name)}
		<div class="box" style="width:304px;margin-bottom:24px">
			<div class="t-decide" id={name}>
				{#each buttons as [variant, label], i (i)}
					<button type="button" class="t-btn {variant}" data-answer={i === buttons.length - 1 ? 'next' : 'other'}>{label}</button>
				{/each}
			</div>
		</div>
	{/each}
</div>
