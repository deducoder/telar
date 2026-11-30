<script lang="ts">
	import Stepper from '../../../../components/Stepper/Stepper.svelte';
	import PasswordField from '../../../../components/PasswordField/PasswordField.svelte';
	import Upload from '../../../../components/Upload/Upload.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const stepper = { decreaseLabel: 'Quitar uno', increaseLabel: 'Agregar uno', label: 'Cantidad' };
	const upload = { accept: 'image/*', emptyLabel: 'Agregar foto', editLabel: 'Cambiar', editAriaLabel: 'Cambiar foto', chooseAnotherLabel: 'Elegir otra', removeLabel: 'Quitar foto', progressLabel: 'Subiendo', rejectedText: 'No se acepta' };
	const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;align-items:flex-start">
	<div data-name="stepper"><Stepper {...stepper} value={5} /></div>
	<div data-name="small stepper"><Stepper {...stepper} value={5} variant="small" /></div>
	<div data-name="field stepper" style="width:200px"><Stepper {...stepper} value={5} variant="field" /></div>
	<div data-name="field button" style="width:280px"><div class="t-field" style="position:relative"><PasswordField aria-label="Clave" showLabel="Mostrar" hideLabel="Ocultar" /></div></div>
	<div data-name="empty upload"><Upload {...upload} /></div>
	<div data-name="upload with image"><Upload {...upload} image={PIXEL} /></div>
	<a data-name="notice" class="t-notice t-notice--info t-notice--action" href="#notice"><div><b>Aviso</b>Una frase corta.</div></a>
	<footer class="t-foot">
		<div class="social" data-name="social link">
			<a href="#social" aria-label="Red del lugar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280H280v-400h160v80H360v240h80z" /></svg></a>
		</div>
	</footer>
</div>
