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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
  font: var(--text-label);
  letter-spacing: var(--text-label-tracking);
  color: var(--ink);
}

.mu-input {
  box-sizing: border-box;
  width: 100%;
  height: 36px;
  margin: 0;
  padding: 0 var(--space-3);
  background: var(--surface-raised);
  color: var(--ink);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  font: var(--text-body);
  letter-spacing: var(--text-body-tracking);
  transition:
    border-color var(--duration-fast) var(--easing-standard),
    box-shadow var(--duration-fast) var(--easing-standard);
}

.mu-input::placeholder {
  color: var(--ink-muted);
  opacity: 1;
}

/* Фокус — рамка толщиной 2px: 1px border + 1px внутренней тени, без сдвига вёрстки.
   Прозрачный outline становится видимым в режиме высокой контрастности Windows,
   где box-shadow не рисуется. */
.mu-input:focus-visible {
  outline: var(--focus-ring-width) solid transparent;
  border-color: var(--focus-ring);
  box-shadow: inset 0 0 0 1px var(--focus-ring);
}

.mu-input[aria-invalid='true'] {
  border-color: var(--danger);
}

.mu-input[aria-invalid='true']:focus-visible {
  box-shadow: inset 0 0 0 1px var(--danger);
}

.mu-input:disabled {
  opacity: var(--disabled-opacity);
  cursor: not-allowed;
}

.mu-hint,
.mu-error {
  font: var(--text-caption);
  letter-spacing: var(--text-caption-tracking);
}

.mu-hint {
  color: var(--ink-muted);
}

.mu-error {
  color: var(--danger);
}
</style>
