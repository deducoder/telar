<script lang="ts">
	import List from '../../../components/List/List.svelte';
	import ListItem from '../../../components/ListItem/ListItem.svelte';
	import Popover from '../../../components/Popover/Popover.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	/** A `List` with one kind of row: the ones that `open`, the ones that only say a `fact`, a `long` one, one that is `off`, some switches between other rows (`switch`), or one of each piece that goes in a list (`mixed`). */
	let { theme = 'light', kind = 'open', title = '', detail = '', plain = '', error = '' }: { theme?: string; kind?: string; title?: string; detail?: string; plain?: string; error?: string } = $props();
	let on = $state(false);
	let touched = $state<string[]>([]);
	const touch = (name: string) => () => void touched.push(name);
	const LONG = 'Aviso'.repeat(24);
</script>

<svelte:window onhashchange={() => touched.push(location.hash)} />

<div class="telar" data-theme={theme} data-touched={touched.join(' ')} data-on={on} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<List title={title || undefined} label={title ? undefined : 'Cuenta'} plain={!!plain}>
		{#if kind === 'open'}
			<ListItem label="Perfil" detail={detail ? 'Nombre y foto' : undefined} href="#perfil" />
			<ListItem label="Idioma" detail={detail ? 'De la pantalla' : undefined} value="Español" onclick={touch('idioma')} />
			<ListItem label="Contraseña" detail={detail ? 'Cambiada en marzo' : undefined} href="#contrasena" />
		{:else if kind === 'fact'}
			<ListItem label="Folio" value="A-1042" />
			<ListItem label="Fecha" value="12 de enero" detail={detail ? 'Del pedido' : undefined} />
			<ListItem label="Pago" value="Tarjeta" />
		{:else if kind === 'long'}
			<ListItem label={LONG} detail={LONG} href="#largo" />
			<ListItem label={LONG} value={LONG} href="#valor" />
			<ListItem label="Folio" value={LONG} />
		{:else if kind === 'off'}
			<ListItem label="Perfil" href="#perfil" />
			<ListItem label="Idioma" href="#idioma" onclick={touch('idioma')} disabled />
			<ListItem label="Avisos" onclick={touch('avisos')} disabled />
			<ListItem label="Contraseña" href="#contrasena" />
		{:else if kind === 'switch'}
			<Switch label="Correo" detail={detail ? 'Un resumen al día' : undefined} bind:checked={on} error={error || undefined} />
			<ListItem label="Perfil" href="#perfil" />
			<Switch label="Teléfono" detail={detail ? 'Solo lo urgente' : undefined} />
			<Switch label="Sonido" detail={detail ? 'Al recibir un aviso' : undefined} disabled />
			<ListItem label="Folio" value="A-1042" />
		{:else if kind === 'mixed'}
			<ListItem label="Perfil" href="#perfil" />
			<ListItem label="Folio" value="A-1042" />
			<ListItem label="Idioma" value="Español" onclick={touch('idioma')} />
			<Popover label="Desglose" triggerClass="t-dl-row">
				{#snippet trigger()}Total<span class="v">$540</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>{/snippet}
				<Switch label="Con envío" />
				<Switch label="Con propina" />
			</Popover>
			<ListItem label="Contraseña" href="#contrasena" />
		{/if}
	</List>
</div>
