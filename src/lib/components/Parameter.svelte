<script lang="ts">
    import Slider from "./Slider.svelte";

    interface Props {
        min: number;
        max: number;
        value: number;
        step: number;
        label: string;
        description: string;
    }

    let { min, max, value = $bindable(), step, label, description }: Props = $props();
</script>

<div class="parameter-wrap">
    <div class="parameter">
        <div class="content">
            <p class="label">{label}</p>
            <span class="value">{value}</span>
        </div>
        <Slider {min} {max} bind:value {step} />
    </div>
    <p class="description">{description}</p>
</div>

<style>
    .parameter-wrap {
        display: flex;
        flex-direction: row;
        gap: 1.75rem;
    }

    .parameter {
        display: flex;
        flex-direction: column;
        min-width: 10rem;
        width: 100%;
        max-width: 16rem;
    }

    .content {
        display: flex;
        justify-content: space-between;
    }

    .label {
        font-size: 0.875rem;
        font-weight: 400;
        color: var(--color-text, #000);
    }

    .value {
        font-size: 0.875rem;
        font-weight: 400;
        color: var(--color-text-secondary, #848484);
        
    }

    .description {
        font-size: 0.75rem;
        font-weight: 400;
        color: var(--color-text-secondary, #848484);
        min-width: 10rem;
        max-width: 10rem;
        text-align: left;
    }

</style>
