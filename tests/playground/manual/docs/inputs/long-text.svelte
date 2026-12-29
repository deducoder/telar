<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';

	let minutes = $state(
		'Se revisó el dibujo final y se aprobó con dos cambios: el cielo más claro y el nombre del barrio abajo a la derecha.\n\nLa pintura llega el jueves. Hay que recibirla en la bodega antes de las 12 y contar que vengan todos los botes.\n\nEl sábado se limpia la barda y se marca la cuadrícula. El domingo se empieza a pintar por la parte de arriba.\n\nFalta confirmar quién presta el andamio y a qué hora se puede cerrar la calle.'
	);
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Reunión" value="Avance del mural" />
	<TextArea label="Acuerdos" help="Los recibe quien fue invitado." bind:value={minutes} />
</div>
