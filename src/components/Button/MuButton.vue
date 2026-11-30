<script setup lang="ts">
import type { ButtonProps } from './types'

defineOptions({ name: 'MuButton' })

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  type: 'button',
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()

defineSlots<{
  default?: () => unknown
  icon?: () => unknown
}>()

// При loading кнопка не получает атрибут disabled: так она не теряет фокус посреди действия.
// Нажатие блокируем сами, как это делает браузер для disabled: без отправки формы
// для type="submit" и без всплытия к родителям.
function onClick(event: MouseEvent) {
  if (props.loading) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button
    :type="type"
    :class="['mu-btn', `mu-btn--${variant}`, `mu-btn--${size}`, { 'mu-btn--loading': loading }]"
    :disabled="disabled"
    :aria-disabled="loading || undefined"
    :aria-busy="loading || undefined"
    @click="onClick"
  >
    <span v-if="loading" class="mu-spinner" aria-hidden="true" />
    <span v-else-if="$slots.icon" class="mu-btn__icon"><slot name="icon" /></span>
    <slot />
  </button>
</template>

<style>
.mu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  box-sizing: border-box;
  height: 36px;
  margin: 0;
  padding: 0 var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font: 500 14px/1 var(--font-sans);
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--easing-standard),
    border-color var(--duration-fast) var(--easing-standard),
    filter var(--duration-fast) var(--easing-standard);
}

.mu-btn:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.mu-btn--sm {
  height: 28px;
  padding: 0 var(--space-3);
  font-size: 13px;
}

.mu-btn--lg {
  height: 44px;
  padding: 0 var(--space-5);
  font-size: 15px;
}

.mu-btn--primary {
  background: var(--brand);
  color: var(--on-brand);
}

.mu-btn--secondary {
  background: var(--surface-raised);
  color: var(--ink);
  border-color: var(--border-strong);
}

.mu-btn--ghost {
  background: transparent;
  color: var(--brand);
}

.mu-btn--danger {
  background: var(--danger);
  color: var(--on-danger);
}

/* Наведение только у доступной кнопки */
.mu-btn:enabled:not([aria-disabled='true']):hover {
  &.mu-btn--primary {
    background: var(--brand-hover);
  }
  &.mu-btn--secondary {
    background: var(--surface-sunken);
  }
  &.mu-btn--ghost {
    background: var(--brand-subtle);
  }
  &.mu-btn--danger {
    filter: brightness(0.92);
  }
}

.mu-btn:disabled {
  opacity: var(--disabled-opacity);
  cursor: not-allowed;
}

.mu-btn--loading {
  cursor: progress;
}

.mu-btn__icon {
  display: inline-flex;
  flex: none;
}

.mu-spinner {
  flex: none;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: var(--radius-full);
  animation: mu-spin 0.7s linear infinite;
}

@keyframes mu-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mu-spinner {
    animation: none;
  }
}
</style>
