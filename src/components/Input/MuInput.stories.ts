import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref } from 'vue'
import MuInput from './MuInput.vue'

const meta = {
  title: 'Компоненты/Input',
  component: MuInput,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'],
    },
  },
  args: {
    label: 'Имя',
    placeholder: 'Например, Анна',
    type: 'text',
    hint: '',
    error: '',
    disabled: false,
  },
  render: (args) => ({
    components: { MuInput },
    setup() {
      const value = ref('')
      return { args, value }
    },
    template: '<div style="max-width:320px"><MuInput v-bind="args" v-model="value" /></div>',
  }),
} satisfies Meta<typeof MuInput>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { name: 'Песочница' }

export const WithHint: Story = {
  name: 'С подсказкой',
  args: {
    label: 'Почта',
    type: 'email',
    placeholder: 'name@example.com',
    hint: 'На неё придёт письмо для входа',
  },
}

export const WithError: Story = {
  name: 'С ошибкой',
  args: {
    label: 'Логин',
    hint: 'Латиница и цифры',
    error: 'Ошибка: минимум 3 символа',
  },
}

export const Disabled: Story = {
  name: 'Недоступно',
  args: { label: 'Город', placeholder: 'Москва', disabled: true },
}

// Ошибка появляется после потери фокуса и обновляется на ввод, только если уже показана
export const ValidateOnBlur: Story = {
  name: 'Проверка при потере фокуса',
  render: () => ({
    components: { MuInput },
    setup() {
      const value = ref('')
      const touched = ref(false)
      const error = computed(() =>
        touched.value && value.value.length < 3 ? 'Ошибка: минимум 3 символа' : '',
      )
      return { value, touched, error }
    },
    template: `
      <div style="max-width:320px">
        <MuInput v-model="value" label="Логин" hint="Латиница и цифры" :error="error"
          autocomplete="username" @blur="touched = true" />
      </div>`,
  }),
}
