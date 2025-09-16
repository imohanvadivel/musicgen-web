<script lang="ts">
	import Button from './Button.svelte';
	import CircleLoader from './CircleLoader.svelte';
	import CheckMark from '$lib/assets/checkMark.svg';

	interface Props {
		modelReady: boolean;
		modelLoadingProgress: number | undefined;
		generateAudio: () => void;
		prompt: string;
	}

	let { modelReady, modelLoadingProgress, generateAudio, prompt = $bindable() }: Props = $props();

	$inspect({ modelReady });
	$inspect({ modelLoadingProgress });
</script>

<div class="cnt" class:initializing={!modelReady}>
	<textarea bind:value={prompt} placeholder="Describe the music that you want to generate..."></textarea>

	<footer>
		<Button disabled={!modelReady} onclick={generateAudio}>Generate Audio</Button>
		{#if !modelReady}
			{#if modelLoadingProgress && modelLoadingProgress < 1}
				<div class="circle-loader-container">
					<CircleLoader show={!modelReady} progress={Number(modelLoadingProgress!.toFixed(1))} />
					<span
						>Downloading Model - <span class="progress-text"
							>{(modelLoadingProgress! * 100).toFixed(1)}%</span
						></span
					>
				</div>
			{:else}
				<div class="circle-loader-container">
					<!-- {@html CheckMark} -->
					<CircleLoader show={!modelReady} />
					<span>Initializing Model</span>
				</div>
			{/if}
		{/if}
	</footer>
</div>

<style>
	.cnt {
		width: 100%;
		height: 100%;
		border: 1px solid var(--color-border, #cecdcc);
		border-radius: 0.375rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.75rem;
		align-items: flex-start;
		min-height: 14rem;
		flex: 1;
		max-width: 28em;
		/* margin-bottom: 2rem; */
	}

    @media (--medium-viewport) {
        .cnt.initializing :global(button) {
            display: none;
        }
    }

    @media (--small-viewport) {
        .cnt {
            max-width: calc(100% - 1rem);
        }
    }

	textarea {
		width: 100%;
		flex: 1;
		border: none;
		outline: none;
		resize: none;
		line-height: 1.5;
		font-family: 'sf mono', var(--sans-font-stack);
		font-size: 0.875rem;
	}

	footer {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.circle-loader-container {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.progress-text {
		font-variant-numeric: tabular-nums;
	}

	/* .circle-loader {
        width: 1rem;
        height: 1rem;
        border: 1px solid #000;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .circle-loader-inner {
        width: 100%;
        height: 100%;
        border: 1px solid #000;
        border-radius: 50%;
    } */
</style>
