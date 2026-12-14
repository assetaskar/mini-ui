<script setup lang="ts">
import { computed } from 'vue'
import raw from '../../tokens/tokens.json'
import type { Token, TokensFile, TokenValue } from '../../scripts/tokens'
import { MuButton } from '../components/Button'
import { MuInput } from '../components/Input'

export type TokensSection = 'color' | 'type' | 'spacing' | 'radius' | 'shadow' | 'styles'

const props = defineProps<{ section: TokensSection }>()

const tokens = raw as unknown as TokensFile
const modes = tokens.color.themes
const styles = tokens.styles ?? []
const typeStyles = tokens.type.groups.flatMap((g) => g.styles)

const scale = computed<Token[]>(() => {
  if (props.section === 'color' || props.section === 'type' || props.section === 'styles') return []
  return (tokens[props.section] as { tokens: Token[] }).tokens
})

/** Токены, значение которых зависит от стиля: шрифты, радиусы, тени, размеры. */
const styleTokens = computed<Token[]>(() => {
  const ids = new Set(styles.map((s) => s.id))
  const perStyle = (v: TokenValue) =>
    typeof v !== 'string' && Object.keys(v).every((k) => ids.has(k))
  const fonts = Object.entries(tokens.type.families)
    .filter(([, v]) => perStyle(v))
    .map(([name, value]) => ({ name: `font-${name}`, value }))
  const rest = ['radius', 'shadow', 'control'].flatMap((family) =>
    ((tokens[family] as { tokens: Token[] }).tokens ?? []).filter((t) => perStyle(t.value)),
  )
  return [...fonts, ...rest]
})

const display = (value: TokenValue) =>
  typeof value === 'string'
    ? value
    : Object.entries(value)
        .map(([id, v]) => `${id}: ${v}`)
        .join(' · ')

/** Жёсткие тени: во всех стилях, кроме brutal, смещение нулевое. */
const isHardShadow = (name: string) => /^shadow-(control|card)/.test(name)

/** Смещение — не тень само по себе: для превью добавляем цвет ink, как в shadow-control. */
const shadowPreview = (name: string) =>
  name.endsWith('-offset') ? `var(--mu-${name}) var(--mu-ink)` : `var(--mu-${name})`

/** Значение токена для стиля; у шрифтов — только имя первого шрифта. */
function styleValue(token: Token, style: string): string {
  const value = typeof token.value === 'string' ? token.value : (token.value[style] ?? '')
  return token.name.startsWith('font-') ? value.split(',')[0].replace(/"/g, '') : value
}
</script>

<template>
  <div class="tokens">
    <template v-if="section === 'color'">
      <p class="tokens__hint mu-text-body-sm">
        Образцы слева направо: {{ modes.map((m) => m.name).join(', ') }}.
      </p>
      <div v-for="token in tokens.color.tokens" :key="token.name" class="tokens__row">
        <div
          v-for="mode in modes"
          :key="mode.id"
          :data-mode="mode.id"
          :title="`${mode.name}: ${typeof token.value === 'string' ? token.value : token.value[mode.id]}`"
          class="tokens__swatch"
          :style="{ background: `var(--mu-${token.name})` }"
        />
        <div>
          <code class="mu-text-code">--mu-{{ token.name }}</code>
          <div class="tokens__usage mu-text-body-sm">{{ token.usage }}</div>
        </div>
      </div>
    </template>

    <template v-else-if="section === 'type'">
      <p class="tokens__hint mu-text-body-sm">
        Шрифт зависит от стиля — переключите «Стиль» в панели сверху.
      </p>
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

    <template v-else-if="section === 'styles'">
      <p class="tokens__hint mu-text-body-sm">
        Стиль задаётся атрибутом <code class="mu-text-code">data-style</code> на любом контейнере и
        меняет шрифты, радиусы, толщину границ, высоту элементов и жёсткие тени. Цвета берутся из
        режима.
      </p>
      <div class="tokens__scroll">
        <table class="tokens__table tokens__table--styles mu-text-body-sm">
          <thead>
            <tr>
              <th />
              <th v-for="s in styles" :key="s.id">
                <code class="mu-text-code">{{ s.id }}</code>
                <div class="tokens__usage mu-text-caption">{{ s.usage }}</div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Образец</td>
              <td v-for="s in styles" :key="s.id">
                <div :data-style="s.id" class="tokens__sample">
                  <div class="mu-text-heading">Заявка</div>
                  <MuInput label="Имя" placeholder="Анна" />
                  <MuButton>Отправить</MuButton>
                </div>
              </td>
            </tr>
            <tr v-for="token in styleTokens" :key="token.name">
              <td>
                <code class="mu-text-code">--mu-{{ token.name }}</code>
              </td>
              <td v-for="s in styles" :key="s.id">
                {{ styleValue(token, s.id) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <table v-else class="tokens__table mu-text-body-sm">
      <tbody>
        <tr v-for="token in scale" :key="token.name">
          <td>
            <code class="mu-text-code">--mu-{{ token.name }}</code>
          </td>
          <td>{{ display(token.value) }}</td>
          <td class="tokens__preview">
            <div
              v-if="section === 'spacing'"
              class="tokens__bar"
              :style="{ width: `var(--mu-${token.name})` }"
            />
            <div
              v-else-if="section === 'radius'"
              class="tokens__shape tokens__shape--radius"
              :style="{ borderRadius: `var(--mu-${token.name})` }"
            />
            <template v-else>
              <div class="tokens__shape" :style="{ boxShadow: shadowPreview(token.name) }" />
              <div
                v-if="isHardShadow(token.name)"
                class="tokens__usage tokens__note mu-text-caption"
              >
                видна в brutal
              </div>
            </template>
          </td>
          <td class="tokens__usage">{{ token.usage }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.tokens {
  color: var(--mu-ink);
  max-width: 1040px;
}

.tokens__hint,
.tokens__usage {
  color: var(--mu-ink-muted);
}

.tokens code {
  font-family: var(--mu-font-mono);
}

.tokens__row {
  display: flex;
  gap: var(--mu-space-3);
  align-items: center;
  padding: var(--mu-space-2) 0;
}

.tokens__swatch {
  flex: none;
  width: 56px;
  height: 40px;
  border-radius: var(--mu-radius-md);
  box-shadow: inset 0 0 0 1px var(--mu-border);
}

.tokens__type {
  padding: var(--mu-space-3) 0;
  border-bottom: 1px solid var(--mu-border);
}

.tokens__scroll {
  overflow-x: auto;
}

.tokens__table {
  border-collapse: collapse;
  width: 100%;
}

.tokens__table td,
.tokens__table th {
  padding: var(--mu-space-3) var(--mu-space-4) var(--mu-space-3) 0;
  border-bottom: 1px solid var(--mu-border);
  vertical-align: middle;
  text-align: left;
}

.tokens__table th {
  font-weight: 500;
  vertical-align: top;
}

.tokens__table--styles td:not(:first-child),
.tokens__table--styles th:not(:first-child) {
  width: 22%;
}

.tokens__sample {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--mu-space-3);
  padding: var(--mu-space-3) var(--mu-space-3) var(--mu-space-4);
  background: var(--mu-surface);
}

.tokens__preview {
  width: 96px;
}

.tokens__note {
  margin-top: var(--mu-space-3);
}

.tokens__bar {
  height: 12px;
  background: var(--mu-brand);
}

.tokens__shape {
  width: 64px;
  height: 40px;
  border-radius: var(--mu-radius-md);
  background: var(--mu-surface-raised);
}

.tokens__shape--radius {
  border: 2px solid var(--mu-border-strong);
}
</style>
