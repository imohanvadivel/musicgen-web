<script lang="ts">
    interface Props {
      min: number;
      max: number;
      value: number;     // bindable
      step?: number;
      fillColor?: string;
      trackColor?: string;
      thumbSize?: number; // px
      trackHeight?: number; // px
    }
  
    let {
      min,
      max,
      value = $bindable(),
      step = 1,
      fillColor = "#000",
      trackColor = "#D9D9D9",
      thumbSize = 16,
      trackHeight = 2
    }: Props = $props();
  
    // % filled (0–100) for gradient background
    const pct = $derived(
      Math.max(0, Math.min(1, (value - min) / (max - min))) * 100
    );

  let lastValue = value;

  $effect(() => {
    if (value !== lastValue) {
      lastValue = value;
      if (typeof window !== "undefined" && "vibrate" in navigator) {
        // Short vibration for feedback
        navigator.vibrate(10);
      }
    }
  });
  </script>
  
  <div class="slider-wrap">
    <input
      type="range"
      bind:value
      {min}
      {max}
      {step}
      class="slider"
      style="
        --fill: {fillColor};
        --track: {trackColor};
        --thumb-size: {thumbSize}px;
        --track-h: {trackHeight}px;
        --pct: {pct}%;
      "
    />
  </div>
  
  <style>
    .slider-wrap {
      width: 100%;
    }
  
    .slider {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      background: linear-gradient(
        to right,
        var(--fill) 0 var(--pct),
        var(--track) var(--pct) 100%
      );
      height: var(--track-h);
      outline: none;
      border: none;
      /* Ensure the thumb sits centered on the track */
      position: relative;
    }
  
    /* WebKit (Chrome/Edge/Safari) */
    .slider::-webkit-slider-runnable-track {
      height: var(--track-h);
      background: transparent; /* gradient is on the input itself */
      border-radius: 999px;
    }
    .slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: var(--thumb-size);
      height: var(--thumb-size);
      border-radius: 50%;
      background: #fff;
      border: 2px solid #000; /* black ring */
      margin-top: calc((var(--track-h) - var(--thumb-size)) / 2);
      cursor: pointer;
    }
  
    /* Firefox */
    .slider::-moz-range-track {
      height: var(--track-h);
      background: var(--track);
      border-radius: 999px;
    }
    .slider::-moz-range-progress {
      height: var(--track-h);
      background: var(--fill);
      border-radius: 999px 0 0 999px;
    }
    .slider::-moz-range-thumb {
      width: var(--thumb-size);
      height: var(--thumb-size);
      border-radius: 50%;
      background: #fff;
      border: 6px solid #000; /* black ring */
      cursor: pointer;
    }
  
    /* Optional: nicer focus */
    .slider:focus-visible::-webkit-slider-thumb { outline: 2px solid #0003; }
    .slider:focus-visible::-moz-range-thumb { outline: 2px solid #0003; }
  </style>
  