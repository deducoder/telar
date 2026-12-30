<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import SwipeRemove from '../../../../../components/SwipeRemove/SwipeRemove.svelte';

	let { detail = false, photo = false, ...props }: { detail?: boolean; photo?: boolean; [prop: string]: any } = $props();
	let there = $state(true);
</script>

{#if there}
	<div class="t-li-cards">
		<SwipeRemove {...props} removeName="Quitar Elemento uno" onremove={() => (there = false)}>
			<div class="t-li t-li--edit">
				{#if photo}<span class="t-img t-img--thumb"></span>{/if}<div class="t-li-b">
					<div class="t-li-r">
						<span class="t-li-t">
							<span>Elemento uno</span>{#if detail}<small>Detalle breve · Otro detalle</small>{/if}
						</span>
						<span class="t-li-p">$60</span>
					</div>
					<div class="t-stepper t-stepper--small">
						<button aria-label="Menos">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg>
						</button>
						<output>2</output>
						<button aria-label="Más">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>
						</button>
					</div>
				</div>
			</div>
		</SwipeRemove>
	</div>
{:else}
	<Button variant="text" onclick={() => (there = true)}>Volver a ponerlo</Button>
{/if}
