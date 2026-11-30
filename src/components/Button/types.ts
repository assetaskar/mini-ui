export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Показывает спиннер и блокирует нажатие. Кнопка остаётся в порядке Tab. */
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
}
