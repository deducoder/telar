<script lang="ts" module>
	export const piece = {
		title: 'Dialog',
		board: 'Dialog',
		states: [
			'Confirmation',
			'Stacked',
			'One answer',
			'Long message',
			'Task',
			'Long task',
			'Question',
			'Wide detail'
		],
		checks: {
			'Confirmation': '.t-dialog[role="alertdialog"] .t-decide > .t-btn--text + .t-btn--primary[data-initial]',
			'Stacked': '.t-dialog .t-decide > .t-btn--text[data-initial] + .t-btn--destructive:not([data-initial])',
			'One answer': '.t-dialog .t-decide > .t-btn--primary:only-child',
			'Long message': '.t-dialog[role="alertdialog"] .t-dialog-body > p',
			'Task': '.t-dialog--zones[role="dialog"] .t-dialog-foot .t-btn--primary:only-child',
			'Long task': '.t-dialog--zones .t-dialog-foot .t-btn--text + .t-btn--primary',
			'Question': '.t-dialog--zones[role="alertdialog"] .t-decide > .t-btn--text[data-initial] + .t-btn--destructive',
			'Wide detail': '.t-dialog--zones .t-dialog-head + .t-dialog-body:last-child'
		},
		opens: {
			'Confirmation': 'button',
			'Stacked': 'button',
			'One answer': 'button',
			'Long message': 'button',
			'Task': 'button',
			'Long task': 'button',
			'Question': 'button',
			'Wide detail': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import One from '../manual/docs/dialog/dialog-one.svelte';
	import Question from '../manual/docs/dialog/dialog.svelte';
	import Stacked from '../manual/docs/dialog/dialog-stacked.svelte';
	import Detail from '../manual/docs/dialog/dialog-detail.svelte';
	import Field from '../../../components/Field/Field.svelte';
	let o1 = $state(false);
	let o3 = $state(false);
	let o6 = $state(false);
	let o7 = $state(false);
</script>

{#snippet ask(title: string)}<h2 style="text-align:center">{title}</h2>{/snippet}
{#snippet answers(no: string, yes: string, close: () => void)}<div class="t-decide"><Button variant="text" onclick={close}>{no}</Button><Button data-initial onclick={close}>{yes}</Button></div>{/snippet}
<State name="Confirmation"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o1 = true)}>Abrir confirmación</button><Dialog bind:open={o1} role="alertdialog" label="¿Publicar los cambios?">
	{#snippet header()}{@render ask('¿Publicar los cambios?')}{/snippet}
	<p style="margin:0;text-align:center;color:var(--text-muted)">Los cambios se verán de inmediato.</p>
	{#snippet footer()}{@render answers('Ahora no', 'Publicar', () => (o1 = false))}{/snippet}
</Dialog></State>
<State name="Stacked"><Stacked /></State>
<State name="One answer"><One /></State>
<State name="Long message"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o3 = true)}>Abrir aviso largo</button><Dialog bind:open={o3} role="alertdialog" label="Cambiar el horario">
	{#snippet header()}{@render ask('Cambiar el horario')}{/snippet}
	<p style="margin:0;text-align:center;color:var(--text-muted)">Los elementos que ya existen conservarán el horario anterior; los nuevos usarán el horario que acabas de elegir para toda la cuenta.</p>
	{#snippet footer()}{@render answers('Cancelar', 'Cambiar', () => (o3 = false))}{/snippet}
</Dialog></State>
{#snippet head(close: () => void)}<div style="display:flex;align-items:flex-start;gap:8px"><h2 style="flex:1;min-width:0">Editar elemento</h2><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" style="margin-block:-8px" onclick={close}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg></button></div>{/snippet}
<State name="Task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o6 = true)}>Abrir tarea</button><Dialog bind:open={o6} label="Editar elemento" width={560}>
	{#snippet header()}{@render head(() => (o6 = false))}{/snippet}
	<div style="display:flex;flex-direction:column;gap:16px">
		<Field label="Nombre" value="Elemento uno" data-initial />
		<Field type="money" label="Precio" value={120} />
		<DatePicker label="Disponible desde" value="2026-12-22" />
	</div>
	{#snippet footer()}<div style="display:flex;justify-content:flex-end"><Button onclick={() => (o6 = false)}>Guardar</Button></div>{/snippet}
</Dialog></State>
<State name="Long task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o7 = true)}>Abrir tarea larga</button><Dialog bind:open={o7} label="Editar elemento" width={560}>
	{#snippet header()}{@render head(() => (o7 = false))}{/snippet}
	<div style="display:flex;flex-direction:column;gap:16px">
		{#each ['Nombre', 'Descripción', 'Sección', 'Proveedor', 'Código', 'Medida', 'Color', 'Material', 'Lugar', 'Nota'] as label, at (label)}<Field {label} data-initial={at ? undefined : ''} />{/each}
	</div>
	{#snippet footer()}<div style="display:flex;justify-content:flex-end;gap:8px"><Button variant="text" danger onclick={() => (o7 = false)}>Eliminar</Button><Button onclick={() => (o7 = false)}>Guardar</Button></div>{/snippet}
</Dialog></State>
<State name="Question"><Question /></State>
<State name="Wide detail"><Detail /></State>
