<script setup lang="ts">
import { computed } from 'vue'
import raw from '../../tokens/tokens.json'
import type { Token, TokensFile } from '../../scripts/tokens'

export type TokensSection = 'color' | 'type' | 'spacing' | 'radius' | 'shadow'

const props = defineProps<{ section: TokensSection }>()

const tokens = raw as unknown as TokensFile
const themes = tokens.color.themes
const typeStyles = tokens.type.groups.flatMap((g) => g.styles)

const scale = computed<Token[]>(() => {
  if (props.section === 'color' || props.section === 'type') return []
  return (tokens[props.section] as { tokens: Token[] }).tokens
})

const display = (value: Token['value']) => (typeof value === 'string' ? value : value[themes[0].id])
</script>

<template>
  <div class="tokens">
    <template v-if="section === 'color'">
      <p class="tokens__hint mu-text-body-sm">
        Образцы слева направо: {{ themes.map((t) => t.name).join(', ') }}.
      </p>
      <div v-for="token in tokens.color.tokens" :key="token.name" class="tokens__row">
        <div
          v-for="theme in themes"
          :key="theme.id"
          :data-theme="theme.id"
          :title="`${theme.name}: ${display(token.value)}`"
          class="tokens__swatch"
          :style="{ background: `var(--${token.name})` }"
        />
        <div>
          <code class="mu-text-code">--{{ token.name }}</code>
          <div class="tokens__usage mu-text-body-sm">{{ token.usage }}</div>
        </div>
      </div>
    </template>

    <template v-else-if="section === 'type'">
      <div v-for="style in typeStyles" :key="style.name" class="tokens__type">
        <div :class="`mu-text-${style.name}`">
          Съешь же ещё этих мягких французских булок — Quick brown fox
        </div>
        <div class="tokens__usage mu-text-caption">
          <code>.mu-text-{{ style.name }}</code> · {{ style.fontSize }}/{{ style.lineHeight }} ·
          {{ style.fontWeight }} — {{ style.usage }}
        </div>
      </div>
    </template>

    <table v-else class="tokens__table mu-text-body-sm">
      <tbody>
        <tr v-for="token in scale" :key="token.name">
          <td>
            <code class="mu-text-code">--{{ token.name }}</code>
          </td>
          <td>{{ display(token.value) }}</td>
          <td class="tokens__preview">
            <div
              v-if="section === 'spacing'"
              class="tokens__bar"
              :style="{ width: `var(--${token.name})` }"
            />
            <div
              v-else-if="section === 'radius'"
              class="tokens__shape tokens__shape--radius"
              :style="{ borderRadius: `var(--${token.name})` }"
            />
            <div v-else class="tokens__shape" :style="{ boxShadow: `var(--${token.name})` }" />
          </td>
          <td class="tokens__usage">{{ token.usage }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.tokens {
  color: var(--ink);
  max-width: 880px;
}

.tokens__hint,
.tokens__usage {
  color: var(--ink-muted);
}

.tokens code {
  font-family: var(--font-mono);
}

.tokens__row {
  display: flex;
  gap: var(--space-3);
  align-items: center;
  padding: var(--space-2) 0;
}

.tokens__swatch {
  flex: none;
  width: 56px;
  height: 40px;
  border-radius: var(--radius-md);
  box-shadow: inset 0 0 0 1px var(--border);
}

.tokens__type {
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--border);
}

.tokens__table {
  border-collapse: collapse;
  width: 100%;
}

.tokens__table td {
  padding: var(--space-3) var(--space-4) var(--space-3) 0;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

.tokens__preview {
  width: 96px;
}

.tokens__bar {
  height: 12px;
  background: var(--brand);
}

.tokens__shape {
  width: 64px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--surface-raised);
}

.tokens__shape--radius {
  border: 2px solid var(--border-strong);
}
</style>
