<script lang="ts" module>
	export const piece = {
		title: 'Sheet',
		board: '05b Sheets',
		states: [
			'Half sheet',
			'Full screen',
			'With subtitle',
			'With check',
			'Saving',
			'Section',
			'Switches only',
			'Delete at the end',
			'Delete disabled with its reason',
			'Task',
			'Long task',
			'List of actions'
		],
		checks: {
			'Half sheet': '.t-sheet',
			'Full screen': '.t-sheet input.t-input',
			'With subtitle': '.t-sheet',
			'With check': '.t-sheet-head > .t-iconbtn--primary[aria-label="Guardar"]',
			'Saving': '.t-sheet-head > .t-iconbtn--primary[aria-label="Guardar"]',
			'Section': '.t-sheet-head > .t-iconbtn--primary[aria-label="Listo"]',
			'Switches only': '.t-sheet .t-switch',
			'Delete at the end': '.t-sheet .body > :last-child > .t-btn--text.t-btn--danger.t-btn--block',
			'Delete disabled with its reason': '.t-sheet .body > :last-child > .t-btn-reason > .t-btn--danger:disabled[aria-describedby] + .t-help',
			'Task': '.t-sheet > .t-sheet-header ~ .t-sheet-foot .t-btn--primary',
			'Long task': '.t-sheet > .t-sheet-header ~ .t-sheet-foot .t-btn--primary',
			'List of actions': '.t-sheet > .t-sheet-header ~ .t-sheet-foot .t-btn--danger'
		},
		opens: {
			'Half sheet': 'button',
			'Full screen': 'button',
			'With subtitle': 'button',
			'With check': 'button',
			'Saving': 'button',
			'Section': 'button',
			'Switches only': 'button',
			'Delete at the end': 'button',
			'Delete disabled with its reason': 'button',
			'Task': 'button',
			'Long task': 'button',
			'List of actions': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Actions from '../manual/docs/sheets/sheet-actions.svelte';
	import Task from '../manual/docs/sheets/sheet-task.svelte';
	let s1 = $state(false);
	let s2 = $state(false);
	let s3 = $state(false);
	let s4 = $state(false);
	let s5 = $state(false);
	let s6 = $state(false);
	let s7 = $state(false);
	let s8 = $state(false);
	let s9 = $state(false);
	let s10 = $state(false);
	let saving = $state(false);
	let on = $state(true);

	// Saving takes two seconds, to see the check become the indicator.
	function save() {
		saving = true;
		setTimeout(() => {
			saving = false;
			s5 = false;
		}, 2000);
	}
</script>

<State name="Half sheet"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s1 = true)}>Abrir hoja</button><Sheet bind:open={s1} title="Horario" closeLabel="Cerrar"><p class="t-help">Elige los días y las horas.</p></Sheet></State>
<State name="Full screen"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s2 = true)}>Abrir hoja</button><Sheet bind:open={s2} size="full" title="Nuevo elemento" closeLabel="Cerrar"><div class="t-field"><label class="t-label" for="sh-n">Nombre</label><input id="sh-n" class="t-input" /></div></Sheet></State>
<State name="With subtitle"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s3 = true)}>Abrir hoja</button><Sheet bind:open={s3} title="Detalles" subtitle="Paso 2 de 3" closeLabel="Cerrar"><p class="t-help">Detalle breve.</p></Sheet></State>
<State name="With check"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s4 = true)}>Abrir hoja</button><Sheet bind:open={s4} title="Nuevo elemento" closeLabel="Cerrar" doneLabel="Guardar" onsubmit={() => (s4 = false)}><div class="t-field"><label class="t-label" for="sh-c">Nombre</label><input id="sh-c" class="t-input" placeholder="Elemento uno" /></div></Sheet></State>
<State name="Saving"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s5 = true)}>Abrir hoja</button><Sheet bind:open={s5} title="Nuevo elemento" closeLabel="Cerrar" doneLabel="Guardar" busy={saving} onsubmit={save}><div class="t-field"><label class="t-label" for="sh-s">Nombre</label><input id="sh-s" class="t-input" placeholder="Elemento uno" /></div><p class="t-help">Toca el check: guarda dos segundos.</p></Sheet></State>
<State name="Section"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s6 = true)}>Abrir sección</button><Sheet bind:open={s6} section title="Opciones" subtitle="Elemento uno" closeLabel="Cerrar" backLabel="Regresar" doneLabel="Listo"><div class="t-field"><label class="t-choice"><input type="checkbox" class="t-check" checked /><span>Opción uno</span></label><label class="t-choice"><input type="checkbox" class="t-check" /><span>Opción dos</span></label></div></Sheet></State>
<State name="Switches only"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s7 = true)}>Abrir hoja</button><Sheet bind:open={s7} title="Ajustes" subtitle="Elemento uno" closeLabel="Cerrar"><div class="t-group"><label class="t-line"><span>Recibir solicitudes<small>Si las pausas, nadie puede enviar nuevas.</small></span><input class="t-switch" type="checkbox" role="switch" bind:checked={on} /></label></div><span class="t-help">Los cambios se aplican al tocar.</span></Sheet></State>
<State name="Delete at the end"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s8 = true)}>Abrir hoja</button><Sheet bind:open={s8} title="Editar sección" closeLabel="Cerrar"><div class="t-group"><label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label></div><div style="display:flex;flex-direction:column;align-items:center;padding-top:8px"><Button block variant="text" danger>Eliminar sección</Button></div></Sheet></State>
<State name="Delete disabled with its reason"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s9 = true)}>Abrir hoja</button><Sheet bind:open={s9} title="Editar sección" closeLabel="Cerrar"><div class="t-group"><label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label></div><div style="display:flex;flex-direction:column;align-items:center;padding-top:8px"><Button block variant="text" danger disabled disabledReason="Tiene 3 elementos. Muévelos a otra sección para poder eliminarla.">Eliminar sección</Button></div></Sheet></State>
<State name="Task"><Task /></State>
<State name="Long task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s10 = true)}>Abrir tarea larga</button><Sheet bind:open={s10} label="Editar elemento">
	{#snippet header()}<div style="display:flex;align-items:center;gap:8px"><h2 style="flex:1;min-width:0">Editar elemento</h2><Button variant="text" onclick={() => (s10 = false)}>Cerrar</Button></div>{/snippet}
	<div style="display:flex;flex-direction:column;gap:16px">
		{#each ['Nombre', 'Descripción', 'Sección', 'Proveedor', 'Código', 'Medida', 'Color', 'Material', 'Lugar', 'Nota'] as label (label)}<Field {label} />{/each}
	</div>
	{#snippet footer()}<Button block onclick={() => (s10 = false)}>Guardar</Button>{/snippet}
</Sheet></State>
<State name="List of actions"><Actions /></State>
