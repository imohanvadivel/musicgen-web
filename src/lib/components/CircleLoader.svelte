<script lang="ts">
    interface Props {
        size?: number;
        color?: string;
        strokeWidth?: number;
        progress?: number | null; // Progress value between 0 and 1, or null for infinite loading
        show?: boolean;
    }

    let { size = 16, color = "#000", strokeWidth = 2, progress = null, show = true }: Props = $props();

    // Calculate the circumference and stroke-dasharray based on progress
    let radius = 10;
    let circumference = $derived(2 * Math.PI * radius);
    let strokeDasharray = $derived(circumference);
    let strokeDashoffset = $derived(progress === null ? 0 : circumference - progress * circumference);
    let isInfinite = $derived(progress === null);
</script>

{#if show}
    <div class="circle-loader" style="width: {size}px; height: {size}px;">
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" class="{isInfinite ? 'infinite-svg' : ''}">
            <!-- Background circle -->
            <circle cx="12" cy="12" r={radius} stroke={color} stroke-width={strokeWidth} stroke-opacity="0.2" fill="none" />
            <!-- Progress circle -->
            <circle
                class="progress-circle"
                cx="12"
                cy="12"
                r={radius}
                stroke={color}
                stroke-width={strokeWidth}
                stroke-linecap="round"
                stroke-dasharray={isInfinite ? `${circumference * 0.25} ${circumference * 0.75}` : strokeDasharray}
                stroke-dashoffset={isInfinite ? 0 : strokeDashoffset}
                fill="none"
                transform="rotate(-90 12 12)"
            />
        </svg>
    </div>
{/if}

<style>
    .circle-loader {
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .progress-circle {
        transition: stroke-dashoffset 0.3s ease-in-out;
    }

    .infinite-svg {
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }
        100% {
            transform: rotate(360deg);
        }
    }
</style>
