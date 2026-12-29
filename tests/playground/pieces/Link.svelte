<script lang="ts" module>
	export const piece = {
		title: 'Link',
		board: 'Link',
		states: [
			'Default',
			'Hover',
			'Focus',
			'Pressed',
			'Inside text',
			'Inside text hover',
			'Inside text focus',
			'Class',
			'Class hover',
			'With icon'
		],
		checks: {
			'Default': 'a.t-link:not(.t-link--inline):not(.is-hover):not(.is-focus)',
			'Hover': 'a.t-link:not(.t-link--inline).is-hover',
			'Focus': 'a.t-link:not(.t-link--inline).is-focus',
			'Pressed': 'a.t-link:not(.t-link--inline).is-active',
			'Inside text': 'p>a.t-link--inline:not(.is-hover):not(.is-focus)',
			'Inside text hover': 'p>a.t-link--inline.is-hover',
			'Inside text focus': 'p>a.t-link--inline.is-focus',
			'Class': 'button.t-link:not(.is-hover)',
			'Class hover': 'button.t-link.is-hover',
			'With icon': 'button.t-link .t-ico'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Link from '../../../components/Link/Link.svelte';

	/** The link held in a state of the pointer or the keyboard. */
	const held = (name: string) => (place: HTMLElement) => place.querySelector('a')!.classList.add(name);
</script>

<State name="Default"><Link href="#todo">Ver todo</Link></State>
<State name="Hover"><div {@attach held('is-hover')}><Link href="#todo">Ver todo</Link></div></State>
<State name="Focus"><div {@attach held('is-focus')}><Link href="#todo">Ver todo</Link></div></State>
<State name="Pressed"><div {@attach held('is-active')}><Link href="#todo">Ver todo</Link></div></State>
<State name="Inside text"><p style="margin:0;font:400 16px/24px var(--font-text);color:var(--text)">Al continuar aceptas los <Link inline href="#terminos">términos del servicio</Link>.</p></State>
<State name="Inside text hover"><p style="margin:0;font:400 16px/24px var(--font-text);color:var(--text)" {@attach held('is-hover')}>Al continuar aceptas los <Link inline href="#terminos">términos del servicio</Link>.</p></State>
<State name="Inside text focus"><p style="margin:0;font:400 16px/24px var(--font-text);color:var(--text)" {@attach held('is-focus')}>Al continuar aceptas los <Link inline href="#terminos">términos del servicio</Link>.</p></State>
<State name="Class"><button type="button" class="t-link">Ver todo</button></State>
<State name="Class hover"><button type="button" class="t-link is-hover">Ver todo</button></State>
<State name="With icon"><button type="button" class="t-link"><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z" /></svg>Copiar enlace</button></State>
