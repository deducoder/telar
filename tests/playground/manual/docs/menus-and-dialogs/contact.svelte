<script lang="ts">
	import Menu from '../../../../../components/Menu/Menu.svelte';

	const items = [
		{ value: 'call', label: 'Llamar', href: 'tel:+525555550100' },
		{ value: 'text', label: 'Mandar un mensaje', href: 'sms:+525555550100' },
		{ value: 'mail', label: 'Escribir un correo', href: 'mailto:hola@example.com' }
	];
</script>

<div style="display:flex;justify-content:center">
	<Menu {items} label="Contactar" triggerClass="t-btn t-btn--primary" triggerHref="?contacto" center>
		{#snippet trigger()}Contactar{/snippet}
	</Menu>
</div>
