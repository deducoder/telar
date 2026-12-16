<script lang="ts">
	import StampCard from '../../../../../../components/StampCard/StampCard.svelte';

	// A logo of example: a monogram on its own background, as a business would upload it
	const logo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#24402f"/><text x="48" y="60" text-anchor="middle" font-family="Georgia,serif" font-size="36" fill="#f4efe6">EU</text></svg>');
</script>

<StampCard title="Elemento uno de regalo" progress="0 de 10 · te faltan 10" stamps={{ total: 10, earned: 0, label: "0 de 10 sellos" }} logo={{ src: logo, alt: "Negocio de ejemplo" }} />
