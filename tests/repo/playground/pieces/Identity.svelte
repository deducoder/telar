<script lang="ts" module>
	export const piece = {
		title: 'Identity',
		board: '08 Images',
		states: [
			'With photo',
			'Without line',
			'Without photo',
			'Logo',
			'Logo, owner'
		],
		checks: {
			'With photo': '.t-ident > img.t-ident-img',
			'Without line': '.t-ident > h2:last-child',
			'Without photo': '.t-ident:not(:has(img)) > h2:first-child + p',
			'Logo': '.t-ident.t-ident--logo > img.t-ident-img',
			'Logo, owner': '.t-ident.t-ident--logo .t-upload--round .img'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Identity from '../../../../components/Identity/Identity.svelte';
	import Upload from '../../../../components/Upload/Upload.svelte';
	const LOGO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 3 1'%3E%3Crect width='3' height='1' rx='.2' fill='%23315f4a'/%3E%3Ccircle cx='.5' cy='.5' r='.3' fill='%23e8c872'/%3E%3C/svg%3E";
</script>

<State name="With photo"><Identity image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23a9c4b0'/%3E%3C/svg%3E" alt="Foto del negocio" name="Negocio uno" line="Una línea que lo describe" /></State>
<State name="Without line"><Identity image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23a9c4b0'/%3E%3C/svg%3E" alt="Foto del negocio" name="Negocio uno" /></State>
<State name="Without photo"><Identity name="Negocio uno" line="Una línea que lo describe" /></State>
<State name="Logo"><Identity image={LOGO} alt="Logotipo del negocio" logo name="Negocio uno" line="Una línea que lo describe" /></State>
<State name="Logo, owner"><Identity logo name="Negocio uno" line="Una línea que lo describe">{#snippet upload()}<Upload round image={LOGO} accept="image/*" emptyLabel="Subir logotipo" editLabel="Editar" editAriaLabel="Editar logotipo" chooseAnotherLabel="Elegir otro" removeLabel="Quitar" progressLabel="Subiendo" rejectedText="No se acepta" />{/snippet}</Identity></State>
