import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from '../../../tests/axe'
import { h } from 'vue'
import MuButton from './MuButton.vue'
import type { ButtonProps } from './types'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

function setup(props: ButtonProps = {}, slots: Record<string, () => unknown> = {}) {
  return mount(MuButton, {
    props,
    slots: { default: () => 'Сохранить', ...slots },
    attachTo: document.body,
  })
}

describe('MuButton', () => {
  it('рендерит текст из слота', () => {
    expect(setup().text()).toBe('Сохранить')
  })

  it('по умолчанию type="button", чтобы не отправлять форму случайно', () => {
    expect(setup().attributes('type')).toBe('button')
    expect(setup({ type: 'submit' }).attributes('type')).toBe('submit')
  })

  it('ставит классы варианта и размера', () => {
    const classes = setup({ variant: 'danger', size: 'lg' }).classes()
    expect(classes).toEqual(expect.arrayContaining(['mu-btn', 'mu-btn--danger', 'mu-btn--lg']))
    expect(setup().classes()).toEqual(expect.arrayContaining(['mu-btn--primary', 'mu-btn--md']))
  })

  it('передаёт событие click', async () => {
    const wrapper = setup()
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('disabled: атрибут disabled и нет click', async () => {
    const wrapper = setup({ disabled: true })
    expect(wrapper.attributes()).toHaveProperty('disabled')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  describe('loading', () => {
    it('показывает спиннер вместо иконки и ставит aria-busy, aria-disabled', () => {
      const wrapper = setup({ loading: true }, { icon: () => h('svg', { 'data-test': 'icon' }) })
      expect(wrapper.find('.mu-spinner').attributes('aria-hidden')).toBe('true')
      expect(wrapper.find('[data-test="icon"]').exists()).toBe(false)
      expect(wrapper.attributes('aria-busy')).toBe('true')
      expect(wrapper.attributes('aria-disabled')).toBe('true')
    })

    it('оставляет текст и фокус на кнопке', () => {
      const wrapper = setup({ loading: true })
      expect(wrapper.text()).toBe('Сохранить')
      expect(wrapper.attributes()).not.toHaveProperty('disabled')
      ;(wrapper.element as HTMLButtonElement).focus()
      expect(document.activeElement).toBe(wrapper.element)
    })

    it('блокирует click', async () => {
      const wrapper = setup({ loading: true })
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('не пропускает click к родителям, как disabled', async () => {
      const parent = document.createElement('div')
      document.body.append(parent)
      let bubbled = false
      parent.addEventListener('click', () => (bubbled = true))
      const wrapper = mount(MuButton, {
        props: { loading: true },
        slots: { default: () => 'Сохраняю' },
        attachTo: parent,
      })
      ;(wrapper.element as HTMLButtonElement).click()
      expect(bubbled).toBe(false)

      await wrapper.setProps({ loading: false })
      ;(wrapper.element as HTMLButtonElement).click()
      expect(bubbled).toBe(true)
    })

    it('не отправляет форму при type="submit"', () => {
      const form = document.createElement('form')
      document.body.append(form)
      let submitted = false
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        submitted = true
      })
      const wrapper = mount(MuButton, {
        props: { type: 'submit', loading: true },
        slots: { default: () => 'Отправить' },
        attachTo: form,
      })
      ;(wrapper.element as HTMLButtonElement).click()
      expect(submitted).toBe(false)
    })
  })

  it('без loading атрибутов aria-busy и aria-disabled нет', () => {
    const wrapper = setup()
    expect(wrapper.attributes()).not.toHaveProperty('aria-busy')
    expect(wrapper.attributes()).not.toHaveProperty('aria-disabled')
  })

  it('рендерит слот icon', () => {
    const wrapper = setup({}, { icon: () => h('svg', { 'data-test': 'icon' }) })
    expect(wrapper.find('.mu-btn__icon [data-test="icon"]').exists()).toBe(true)
  })

  it('пробрасывает атрибуты, например aria-label', () => {
    const wrapper = mount(MuButton, { attrs: { 'aria-label': 'Добавить' } })
    expect(wrapper.attributes('aria-label')).toBe('Добавить')
  })

  describe('доступность (axe)', () => {
    it.each(['primary', 'secondary', 'ghost', 'danger'] as const)('%s', async (variant) => {
      const wrapper = setup({ variant })
      expect(await axe(wrapper.element)).toHaveNoViolations()
    })

    it('loading', async () => {
      const wrapper = setup({ loading: true })
      expect(await axe(wrapper.element)).toHaveNoViolations()
    })

    it('кнопка-иконка с aria-label', async () => {
      const wrapper = mount(MuButton, {
        attrs: { 'aria-label': 'Добавить' },
        slots: { icon: () => h('svg', { 'aria-hidden': 'true' }) },
        attachTo: document.body,
      })
      expect(await axe(wrapper.element)).toHaveNoViolations()
    })
  })
})
