import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import MuButton from './MuButton.vue'

type StoryArgs = InstanceType<typeof MuButton>['$props'] & { label: string }

const plusIcon = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
  stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>`

const meta = {
  title: 'Компоненты/Button',
  component: MuButton,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['button', 'submit'] },
    label: { control: 'text', name: 'Текст (слот)' },
  },
  args: {
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
    type: 'button',
    label: 'Сохранить',
  },
  render: (args) => ({
    components: { MuButton },
    setup: () => ({ args }),
    template: '<MuButton v-bind="args">{{ args.label }}</MuButton>',
  }),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { name: 'Песочница' }

export const Variants: Story = {
  name: 'Варианты',
  render: () => ({
    components: { MuButton },
    template: `
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <MuButton>Сохранить</MuButton>
        <MuButton variant="secondary">Отмена</MuButton>
        <MuButton variant="ghost">Подробнее</MuButton>
        <MuButton variant="danger">Удалить проект</MuButton>
      </div>`,
  }),
}

export const Sizes: Story = {
  name: 'Размеры',
  render: () => ({
    components: { MuButton },
    template: `
      <div style="display:flex;gap:12px;align-items:center">
        <MuButton size="sm">Маленькая</MuButton>
        <MuButton size="md">Средняя</MuButton>
        <MuButton size="lg">Большая</MuButton>
      </div>`,
  }),
}

export const WithIcon: Story = {
  name: 'С иконкой',
  render: () => ({
    components: { MuButton },
    setup: () => ({ plusIcon }),
    template: `
      <div style="display:flex;gap:12px;align-items:center">
        <MuButton><template #icon><span v-html="plusIcon" style="display:contents" /></template>Создать</MuButton>
        <MuButton variant="secondary" aria-label="Добавить"><template #icon><span v-html="plusIcon" style="display:contents" /></template></MuButton>
      </div>`,
  }),
}

export const Loading: Story = {
  name: 'Загрузка',
  // Спиннер появляется только после клика, а на скриншоте история совпала бы с «Песочницей».
  // Состояние загрузки на скриншотах проверяет «Загрузка: все варианты».
  tags: ['no-visual'],
  render: () => ({
    components: { MuButton },
    setup() {
      const saving = ref(false)
      const save = () => {
        saving.value = true
        setTimeout(() => (saving.value = false), 2000)
      }
      return { saving, save }
    },
    template: `
      <MuButton :loading="saving" @click="save">{{ saving ? 'Сохраняю' : 'Сохранить' }}</MuButton>`,
  }),
}

export const LoadingState: Story = {
  name: 'Загрузка: все варианты',
  render: () => ({
    components: { MuButton },
    template: `
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <MuButton loading>Сохраняю</MuButton>
        <MuButton variant="secondary" loading>Отправляю</MuButton>
        <MuButton variant="ghost" loading>Загружаю</MuButton>
        <MuButton variant="danger" loading>Удаляю</MuButton>
      </div>`,
  }),
}

export const Disabled: Story = {
  name: 'Недоступна',
  render: () => ({
    components: { MuButton },
    template: `
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <MuButton disabled>Сохранить</MuButton>
        <MuButton variant="secondary" disabled>Отмена</MuButton>
        <MuButton variant="ghost" disabled>Подробнее</MuButton>
        <MuButton variant="danger" disabled>Удалить проект</MuButton>
      </div>`,
  }),
}
