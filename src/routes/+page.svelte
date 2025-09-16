<script lang="ts">
	import Worker from '$lib/worker.ts?worker';
	import Input from '$lib/components/Input.svelte';
	import Parameter from '$lib/components/Parameter.svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';
	import Notify from '$lib/components/Notify.svelte';

	const worker = new Worker();
	worker.postMessage({ type: 'init' });

	let showNotification = $state(false);
	let notifyMessage = $state<string | undefined>(undefined);

	let modelReady = $state(false);
	let modelLoading = $state(false);
	let modelLoadingProgress = $state<number | undefined>(undefined);

	let guidance_scale = $state(3);
	let temperature = $state(1);
	let duration = $state(10);

	let isGeneratingAudio = $state(false);
	let progress = $state(0);
	let audioUrl = $state<string | undefined>(undefined);

	let prompt = $state(
		'A dynamic blend of hip-hop and orchestral elements, with sweeping strings and brass, evoking the vibrant energy of the city.'
	);

	$effect(() => {
		worker.onmessage = (event) => {
			const { type, data } = event.data;

			switch (type) {
				case 'modelReady':
					modelReady = true;
					modelLoading = false;
					break;

				case 'modelLoading':
					modelLoading = true;
					break;

				case 'modelLoadingProgress':
					modelLoadingProgress = data;
					break;

				case 'modelLoadingError':
					showNotification = true;
					notifyMessage = data;
					break;

				case 'generatingAudio':
					isGeneratingAudio = true;
					break;

				case 'audioGenerationProgress':
					progress = data;
					break;

				case 'audioGenerated':
					audioUrl = data;
					isGeneratingAudio = false;
					break;
			}
		};
	});

	function generateAudio() {
		audioUrl = undefined;
		worker.postMessage({
			type: 'generateAudio',
			data: { prompt, guidance_scale, temperature, duration }
		});
	}
</script>

<div class="app-cnt">
	<h1>MusicGen Web</h1>

	<p class="desc">
		MusicGen is a single Language Model (LM) for conditional music generation, developed by Meta.
		This playground runs a quantized version of MusicGen small model directly in your browser using
		ONNX Runtime.
	</p>

	<div class="col2">
		<p class="desc">
			Checkout the article <a href="https://mohanvadivel.com/thoughts" style="display: inline; "
				>Bringing Local ML Inference to the<br class="desktop-br" /> Web</a
			> to learn more about running ML models locally.
		</p>

		<p class="desc">
			Checkout my <a href="https://mohanvadivel.com/projects">other experiments</a>.
		</p>
	</div>

	<h2>Describe the music</h2>

	<Input {modelReady} {modelLoadingProgress} {generateAudio} bind:prompt />

	<div class="parameters-section">
		<Parameter
			bind:value={duration}
			min={1}
			max={30}
			step={1}
			label="Duration"
			description="The length of the generated audio clip, in seconds"
		/>

		<Parameter
			bind:value={guidance_scale}
			min={1}
			max={10}
			step={1}
			label="Guidance Scale"
			description="How strictly the output follows the prompt"
		/>

		<Parameter
			bind:value={temperature}
			min={0}
			max={2}
			step={0.1}
			label="Temperature"
			description="How random or creative the output should be"
		/>
	</div>

	{#if audioUrl || isGeneratingAudio}
		<h2 class="audio-clip-title">Audio Clip</h2>
		<AudioPlayer {audioUrl} generationProgress={progress} {isGeneratingAudio} />
	{/if}

	{#if isGeneratingAudio}
		<span class="audio-gen-desc">Generating audio...</span>
	{/if}

	{#if audioUrl}
		<a class="download-clip-desc" href={audioUrl} download>Download Clip</a>
	{/if}
</div>

<Notify message={notifyMessage} hide={!showNotification} />

<style>
	.app-cnt {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 2.5rem;
		row-gap: 1rem;
		padding: 2.5rem;
		max-width: max-content;
		width: 100%;
		padding-block-end: 8rem;
	}

	h1 {
		font-size: 2rem;
		font-weight: 700;
		color: var(--color-text, #000);
		letter-spacing: -0.06em;
		margin-block-start: 2rem;
		grid-column: 1/-1;
		margin-block-end: 1rem;
	}

	@media (--medium-viewport) {
		.app-cnt {
			grid-template-columns: 1fr;
			padding-block-end: 8rem;

			max-width: 100%;
		}

		h1 {
			margin-block-start: 1rem;
			margin-block-end: 0.5rem;
		}
	}

	h2 {
		font-size: 1rem;
		font-weight: 600;
		color: var(--color-text, #000);
		letter-spacing: -0.02em;
		margin-block-end: 0.5rem;
		grid-column: 1/-1;
	}

	.desc {
		font-size: 1rem;
		font-weight: 400;
		color: var(--color-text-secondary, #848484);
		max-width: 28rem;
	}

	.col2 {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 3rem;
	}

	@media (--small-viewport) {
		.app-cnt {
			padding: 1rem;
			padding-block-end: 8rem;
		}

		h1 {
			margin-block-start: 0.5rem;
		}
	}

	.parameters-section {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.audio-gen-desc {
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--color-text-secondary, #848484);
		grid-column: 1/-1;
	}

	.download-clip-desc {
		font-size: 0.875rem;
		font-weight: 400;
		grid-column: 1/-1;
		max-width: fit-content;
	}

	.audio-clip-title {
		margin-block-start: 3rem;
	}

	@media (--medium-viewport) {
		.audio-clip-title {
			margin-block-start: 2rem;
		}

		.desc {
			max-width: 32rem;
		}

		.desktop-br {
			display: none;
		}

		.parameters-section {
			margin-top: 1rem;
			padding: 0 1rem;
		}
	}
</style>
