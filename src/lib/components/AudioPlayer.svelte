<script lang="ts">
	import WaveSurfer from 'wavesurfer.js';
	import waveformVector from '$lib/assets/waveform.svg';

	interface Props {
		audioUrl: string | undefined;
		generationProgress: number;
		isGeneratingAudio: boolean;
	}

	let { audioUrl, generationProgress, isGeneratingAudio }: Props = $props();

	let waveContainer: HTMLDivElement | undefined;

	let wavesurfer: WaveSurfer | undefined;

	let isPlaying = $state(false);

	$effect(() => {
		if (audioUrl && waveContainer) {
			wavesurfer = WaveSurfer.create({
				container: waveContainer,
				waveColor: '#ECC9C9',
				progressColor: '#000000',
				barGap: 1,
				barWidth: 2,
				dragToSeek: true,
				cursorColor: '#ff0000',
				cursorWidth: 3,
				url: audioUrl,
				height: 36
			});

			wavesurfer.on('finish', () => {
				isPlaying = false;
			});
		}
	});

	function play() {
		wavesurfer?.play();
		isPlaying = true;
	}

	function pause() {
		wavesurfer?.pause();
		isPlaying = false;
	}
</script>

<div
	class="audio-player-cnt"
	class:generating={isGeneratingAudio}
	style="--progress: {generationProgress * 100}%"
>
	{#if isGeneratingAudio}
		<button aria-label="Generating Audio">
			<svg width="100" height="100" viewBox="0 0 50 50">
				<circle
					cx="25"
					cy="25"
					r="20"
					stroke="#000"
					stroke-width="3"
					fill="none"
					stroke-linecap="round"
					stroke-dasharray="31.4 8"
				>
					<animateTransform
						attributeName="transform"
						type="rotate"
						from="0 25 25"
						to="360 25 25"
						dur="1s"
						repeatCount="indefinite"
					/>
				</circle>
			</svg>
		</button>
	{:else if !isPlaying}
		<button onclick={play} aria-label="Play">
			<svg
				width="14"
				height="14"
				viewBox="0 0 11 12"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<path
					d="M0.743164 10.8086V1.32031C0.743164 0.643555 1.13281 0.322266 1.59766 0.322266C1.80273 0.322266 2.01465 0.383789 2.22656 0.5L10.1904 5.15527C10.7578 5.4834 10.9492 5.70215 10.9492 6.06445C10.9492 6.41992 10.7578 6.64551 10.1904 6.97363L2.22656 11.6289C2.01465 11.7383 1.80273 11.8066 1.59766 11.8066C1.13281 11.8066 0.743164 11.4854 0.743164 10.8086Z"
					fill="black"
				/>
			</svg>
		</button>
	{:else}
		<button onclick={pause} aria-label="Pause">
			<svg
				width="14"
				height="14"
				viewBox="0 0 10 12"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<path
					d="M1.65234 11.7178C1.05762 11.7178 0.743164 11.4033 0.743164 10.8018V1.32031C0.743164 0.71875 1.05762 0.411133 1.65234 0.411133H3.21094C3.80566 0.411133 4.12012 0.691406 4.12012 1.32031V10.8018C4.12012 11.4033 3.80566 11.7178 3.21094 11.7178H1.65234ZM6.62207 11.7178C6.02051 11.7178 5.70605 11.4033 5.70605 10.8018V1.32031C5.70605 0.71875 6.02051 0.411133 6.62207 0.411133H8.17383C8.77539 0.411133 9.08301 0.691406 9.08301 1.32031V10.8018C9.08301 11.4033 8.77539 11.7178 8.17383 11.7178H6.62207Z"
					fill="black"
				/>
			</svg>
		</button>
	{/if}

	{#if isGeneratingAudio}
		<div class="progress-bar-container">
			<div class="progress-bar"></div>
			{@html waveformVector}
		</div>
	{/if}

	<div class="waveform" bind:this={waveContainer}></div>
</div>

<style>
	.audio-player-cnt {
		display: flex;
		flex-direction: row;
		gap: 1rem;
		height: 3rem;
		border-radius: 0.375rem;
		border: 1px solid var(--color-border, #cecdcc);
		align-items: center;
		padding: 0 0.5rem;
		width: 100%;
		overflow: hidden;
		grid-column: 1/-1;
	}

	.audio-player-cnt.generating {
		padding-right: 0;
	}

	button {
		width: 2.125rem;
		height: 2.125rem;
		border-radius: 50%;
		background: transparent;
		border: 1px solid var(--color-border, #cecdcc);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		flex-shrink: 0;
	}

	button:hover {
		border-color: var(--color-border-strong);
	}

	.waveform {
		width: 100%;
	}

	.generating .waveform {
		display: none;
	}

	.progress-bar-container {
		width: 100%;
		height: 3rem;
		position: relative;
		display: flex;
		align-items: center;
	}

	.progress-bar-container :global(svg) {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		object-fit: none; /* important to disable cover/stretch */
		pointer-events: none;
	}

	.progress-bar {
		width: 100%;
		height: 3rem;
		background: radial-gradient(circle at top left, #fcd7e1, #d8e6fb, #e6f9e9);
		position: absolute;
		left: var(--progress);
		top: 0;
		bottom: 0;
		right: 0;
		border-radius: 0 0.375rem 0.375rem 0;
		z-index: 1;
	}
</style>
