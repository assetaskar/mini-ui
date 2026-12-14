import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { themeVars, type ThemeMode, type ThemeReport, type ThemeVars } from '../theme/themeVars'

export interface UseThemeVarsOptions {
  /** Режим контейнера (`data-mode`). От него зависят hover акцента и проверка обводки фокуса. */
  mode?: MaybeRefOrGetter<ThemeMode | undefined>
}

export interface UseThemeVarsReturn {
  /** Переменные для `:style` контейнера темы; пустой объект, если акцент не задан или не #rrggbb. */
  vars: ComputedRef<ThemeVars>
  /** Цвета и контрасты, которые получились; `null`, если акцент не задан. */
  report: ComputedRef<ThemeReport | null>
}

/**
 * Реактивная тема из цвета акцента автора формы.
 *
 * ```vue
 * <script setup>
 * const { vars } = useThemeVars(() => form.accent, { mode: () => form.mode })
 * </script>
 * <template>
 *   <section :data-mode="form.mode" :data-style="form.style" :style="vars">…</section>
 * </template>
 * ```
 */
export function useThemeVars(
  accent: MaybeRefOrGetter<string | null | undefined>,
  options: UseThemeVarsOptions = {},
): UseThemeVarsReturn {
  const result = computed(() => themeVars(toValue(accent), toValue(options.mode)))
  return {
    vars: computed(() => result.value?.vars ?? {}),
    report: computed(() => result.value?.report ?? null),
  }
}
