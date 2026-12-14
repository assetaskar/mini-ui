<script setup lang="ts">
import { computed, useAttrs, useId, useTemplateRef } from 'vue'
import type { InputProps } from './types'

defineOptions({ name: 'MuInput', inheritAttrs: false })

const props = withDefaults(defineProps<InputProps>(), {
  type: 'text',
  disabled: false,
})

const model = defineModel<string>({ default: '' })

const attrs = useAttrs()
const autoId = useId()

const inputId = computed(() => props.id ?? autoId)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)

// class и style относятся к обёртке, остальные атрибуты (name, autocomplete, required,
// обработчики @blur, @focus и т. д.) — к самому <input>
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() => {
  const { class: _class, style: _style, 'aria-describedby': _describedBy, ...rest } = attrs
  return rest
})

const describedBy = computed(() => {
  const ids = [
    attrs['aria-describedby'] as string | undefined,
    props.hint ? hintId.value : undefined,
    props.error ? errorId.value : undefined,
  ].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
})

const input = useTemplateRef<HTMLInputElement>('input')

defineExpose({
  focus: () => input.value?.focus(),
  blur: () => input.value?.blur(),
})
</script>

<template>
  <div class="mu-field" v-bind="rootAttrs">
    <label class="mu-label" :for="inputId">{{ label }}</label>
    <input
      :id="inputId"
      ref="input"
      v-model="model"
      v-bind="inputAttrs"
      class="mu-input"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
    />
    <span v-if="hint" :id="hintId" class="mu-hint">{{ hint }}</span>
    <span v-if="error" :id="errorId" class="mu-error">{{ error }}</span>
  </div>
</template>

<style>
.mu-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.mu-label {
  font: var(--mu-text-label);
  letter-spacing: var(--mu-text-label-tracking);
  text-transform: var(--mu-text-transform-label);
  color: var(--mu-ink);
}

.mu-input {
  box-sizing: border-box;
  width: 100%;
  height: var(--mu-control-height-md);
  margin: 0;
  padding: 0 var(--mu-space-3);
  background: var(--mu-surface-raised);
  color: var(--mu-ink);
  border: var(--mu-border-width) solid var(--mu-border-strong);
  border-radius: var(--mu-radius-md);
  font: var(--mu-text-body);
  letter-spacing: var(--mu-text-body-tracking);
  box-shadow: var(--mu-shadow-control);
  transition:
    border-color var(--mu-duration-fast) var(--mu-easing-standard),
    box-shadow var(--mu-duration-fast) var(--mu-easing-standard);
}

.mu-input::placeholder {
  color: var(--mu-ink-muted);
  opacity: 1;
}

.mu-input:focus-visible {
  outline: var(--mu-focus-ring-width) solid transparent;
  border-color: var(--mu-focus-ring);
  box-shadow:
    var(--mu-shadow-control),
    inset 0 0 0 1px var(--mu-focus-ring);
}

.mu-input[aria-invalid='true'] {
  border-color: var(--mu-danger);
}

.mu-input[aria-invalid='true']:focus-visible {
  box-shadow:
    var(--mu-shadow-control),
    inset 0 0 0 1px var(--mu-danger);
}

.mu-input:disabled {
  opacity: var(--mu-disabled-opacity);
  cursor: not-allowed;
}

.mu-hint,
.mu-error {
  font: var(--mu-text-caption);
  letter-spacing: var(--mu-text-caption-tracking);
}

.mu-hint {
  color: var(--mu-ink-muted);
}

.mu-error {
  color: var(--mu-danger);
}
</style>
