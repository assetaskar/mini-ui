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
  gap: var(--mu-space-2);
  box-sizing: border-box;
  height: var(--mu-control-height-md);
  margin: 0;
  padding: 0 var(--mu-space-4);
  border: var(--mu-border-width) solid transparent;
  border-radius: var(--mu-radius-md);
  font: 500 14px/1 var(--mu-font-body);
  box-shadow: var(--mu-shadow-control);
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--mu-duration-fast) var(--mu-easing-standard),
    border-color var(--mu-duration-fast) var(--mu-easing-standard),
    filter var(--mu-duration-fast) var(--mu-easing-standard);
}

.mu-btn:focus-visible {
  outline: var(--mu-focus-ring-width) solid var(--mu-focus-ring);
  outline-offset: var(--mu-focus-ring-offset);
}

.mu-btn--sm {
  height: var(--mu-control-height-sm);
  padding: 0 var(--mu-space-3);
  font-size: 13px;
}

.mu-btn--lg {
  height: var(--mu-control-height-lg);
  padding: 0 var(--mu-space-5);
  font-size: 15px;
}

.mu-btn--primary {
  background: var(--mu-brand);
  color: var(--mu-on-brand);
}

.mu-btn--secondary {
  background: var(--mu-surface-raised);
  color: var(--mu-ink);
  border-color: var(--mu-border-strong);
}

.mu-btn--ghost {
  background: transparent;
  color: var(--mu-brand-text);
}

.mu-btn--danger {
  background: var(--mu-danger);
  color: var(--mu-on-danger);
}

/* Наведение только у доступной кнопки */
.mu-btn:enabled:not([aria-disabled='true']):hover {
  &.mu-btn--primary {
    background: var(--mu-brand-hover);
  }
  &.mu-btn--secondary {
    background: var(--mu-surface-sunken);
  }
  &.mu-btn--ghost {
    background: var(--mu-brand-subtle);
  }
  &.mu-btn--danger {
    filter: brightness(0.92);
  }
}

.mu-btn:disabled {
  opacity: var(--mu-disabled-opacity);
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
  border-radius: var(--mu-radius-full);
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
