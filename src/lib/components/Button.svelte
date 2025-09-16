<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        variant?: "primary" | "secondary";
        children: Snippet;
        disabled?: boolean;
        onclick?: () => void;
    }

    let { children, variant = "primary", disabled = false, onclick }: Props = $props();
</script>

<button class={variant} {disabled} {onclick}>
    {@render children()}
</button>

<style>
    button {
        background-color: #000;
        color: #fff;
        border: none;
        font-size: 0.875rem;
        font-weight: 400;
        cursor: pointer;
        line-height: 1rem;
        padding: 0.375rem 0.75rem;
        border-radius: 0.375rem;
        outline: none;
    }

    button.primary:active {
        background-color: #2e2e2e;
    }

    button.primary:disabled {
        background-color: #717171;
        cursor: not-allowed;
    }

    button.secondary {
        background-color: #fff;
        color: #000;
        border: 1.5px solid #000;
    }

    button.secondary:active {
        background-color: #f0f0f0;
    }
</style>
