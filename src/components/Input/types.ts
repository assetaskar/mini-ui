export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'

export interface InputProps {
  /** Видимая подпись. Обязательна: плейсхолдер её не заменяет. */
  label: string
  placeholder?: string
  type?: InputType
  /** Пояснение под полем. Остаётся видимым и при фокусе, и при ошибке. */
  hint?: string
  /** Текст ошибки. Если задан, поле получает aria-invalid. */
  error?: string
  disabled?: boolean
  /** id поля. По умолчанию генерируется через useId(). */
  id?: string
}
