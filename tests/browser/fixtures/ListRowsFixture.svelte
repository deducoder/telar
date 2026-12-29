<script lang="ts">
	import { untrack } from 'svelte';
	import Avatar from '../../../components/Avatar/Avatar.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import List from '../../../components/List/List.svelte';
	import ListItem from '../../../components/ListItem/ListItem.svelte';
	import Popover from '../../../components/Popover/Popover.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	/** A `List` with one kind of row: the ones that `open`, the ones that only say a `fact`, a `long` one, one that is `off`, some switches between other rows (`switch`), some with something at their start or at their end (`symbol`, `avatar`, `small`, `end`), some with a value and a badge (`both`), some with a `select`, or one of each piece that goes in a list (`mixed`). */
	let { theme = 'light', kind = 'open', title = '', detail = '', plain = '', error = '', long = '' }: { theme?: string; kind?: string; title?: string; detail?: string; plain?: string; error?: string; long?: string } = $props();
	/** What went wrong comes and goes with the buttons under the list. */
	let wrong = $state<string | undefined>(untrack(() => error) || undefined);
	let on = $state(false);
	let often = $state<string | null>('day');
	let touched = $state<string[]>([]);
	const touch = (name: string) => () => void touched.push(name);
	const BELL = 'M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const LONG = 'Aviso'.repeat(24);
</script>

<svelte:window onhashchange={() => touched.push(location.hash)} />

<div class="telar" data-theme={theme} data-touched={touched.join(' ')} data-on={on} data-often={often} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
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
		{:else if ['symbol', 'avatar', 'small'].includes(kind)}
			{#each ['Ana Ruiz', 'Luis Mora', 'Sara León'] as name, at (name)}
				<ListItem label={name} detail={detail ? 'Diseño' : undefined} href={at ? '#persona' : undefined}>
					{#snippet start()}{#if kind === 'symbol'}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={BELL} /></svg>{:else}<Avatar {name} size={kind === 'small' ? 'small' : 'default'} decorative />{/if}{/snippet}
				</ListItem>
			{/each}
		{:else if kind === 'end'}
			<ListItem label="Pedido 1042" detail={detail ? '12 de enero' : undefined} href="#pedido">{#snippet end()}<Badge status="done" label="Entregado" />{/snippet}</ListItem>
			<ListItem label={long ? LONG : 'Pedido 1041'} href="#pedido">{#snippet end()}<Badge status="attention" label="Por revisar" />{/snippet}</ListItem>
			<ListItem label="Pedido 1040" value="$540">{#snippet end()}<Badge status="paused" label="En pausa" plain />{/snippet}</ListItem>
			<ListItem label="Ana Ruiz" value="Diseño">{#snippet start()}<Avatar name="Ana Ruiz" size="small" decorative />{/snippet}{#snippet end()}<IconButton label="Quitar a Ana Ruiz" variant="text" onclick={touch('quitar')}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></IconButton>{/snippet}</ListItem>
		{:else if kind === 'both'}
			<ListItem label="Responsabilidades" value="Calle Reforma 222, Cuauhtémoc" href="#lugar">{#snippet end()}<Badge status="paused" label="En pausa" />{/snippet}</ListItem>
			<ListItem label="Pago" value="Tarjeta" href="#pago">{#snippet end()}<Badge status="done" label="Listo" />{/snippet}</ListItem>
		{:else if kind === 'select'}
			<Switch label="Sonido" detail={detail ? 'Al recibir un aviso' : undefined} />
			<ListItem error={wrong} label={long ? LONG : 'Resumen'} detail={detail ? (long ? LONG : 'Llega a tu correo') : undefined}>
				{#snippet end()}<Select compact label="Resumen" error={wrong} options={[{ value: 'day', label: long ? 'Cada día hábil de la semana, por la mañana' : 'Cada día' }, { value: 'week', label: 'Cada semana' }]} bind:value={often} />{/snippet}
			</ListItem>
			<ListItem label="Perfil" href="#perfil" />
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
	{#if kind === 'select'}<button type="button" onclick={() => (wrong = wrong ? undefined : 'No se guardó. Prueba otra vez.')}>Cambiar</button>{/if}
</div>
