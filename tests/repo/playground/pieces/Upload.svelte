<script lang="ts" module>
	export const piece = {
		title: 'Upload',
		board: '03 Fields',
		states: [
			'Vacío',
			'Subiendo',
			'Con imagen',
			'Con error',
			'Redonda'
		],
		checks: {
			'Vacío': 'button.t-upload ~ *, .t-upload .in',
			'Subiendo': '.t-upload.is-busy[role="progressbar"][aria-valuenow="45"] .bar > i',
			'Con imagen': 'button.t-upload[aria-haspopup="menu"] > img.t-img',
			'Con error': 'button.t-upload.is-error',
			'Redonda': '.t-upload-wrap--center .t-upload--round'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Upload from '../../../../components/Upload.svelte';
</script>

<State name="Vacío"><Upload accept="image/*" emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" hint="JPG o PNG, hasta 5 MB" /></State>
<State name="Subiendo"><Upload accept="image/*" emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" progress={45} /></State>
<State name="Con imagen"><Upload accept="image/*" emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" /></State>
<State name="Con error"><Upload accept="image/*" emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" error="No se pudo subir la foto" retryLabel="Reintentar" /></State>
<State name="Redonda"><Upload accept="image/*" emptyLabel="Agregar foto" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" round centered image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" /></State>
