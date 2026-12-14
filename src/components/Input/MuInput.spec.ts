import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from '../../../tests/axe'
import MuInput from './MuInput.vue'
import type { InputProps } from './types'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

function setup(props: Partial<InputProps> = {}, attrs: Record<string, unknown> = {}) {
  return mount(MuInput, {
    props: { label: 'Имя', ...props },
    attrs,
    attachTo: document.body,
  })
}

describe('MuInput', () => {
  it('связывает подпись и поле через for/id', () => {
    const wrapper = setup()
    const input = wrapper.get('input')
    expect(input.attributes('id')).toBeTruthy()
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(wrapper.get('label').text()).toBe('Имя')
  })

  it('у разных полей в одном приложении разные id', () => {
    const wrapper = mount({
      components: { MuInput },
      template: '<div><MuInput label="Имя" /><MuInput label="Почта" /></div>',
    })
    const [a, b] = wrapper.findAll('input').map((input) => input.attributes('id'))
    expect(a).toBeTruthy()
    expect(a).not.toBe(b)
  })

  it('принимает свой id', () => {
    const wrapper = setup({ id: 'email' })
    expect(wrapper.get('input').attributes('id')).toBe('email')
    expect(wrapper.get('label').attributes('for')).toBe('email')
  })

  describe('v-model', () => {
    it('показывает modelValue', () => {
      const wrapper = mount(MuInput, { props: { label: 'Имя', modelValue: 'Анна' } })
      expect((wrapper.get('input').element as HTMLInputElement).value).toBe('Анна')
    })

    it('отправляет update:modelValue при вводе', async () => {
      const wrapper = setup()
      await wrapper.get('input').setValue('Борис')
      expect(wrapper.emitted('update:modelValue')).toEqual([['Борис']])
    })
  })

  it('без hint и error нет aria-describedby и aria-invalid', () => {
    const input = setup().get('input')
    expect(input.attributes()).not.toHaveProperty('aria-describedby')
    expect(input.attributes()).not.toHaveProperty('aria-invalid')
  })

  it('связывает подсказку через aria-describedby', () => {
    const wrapper = setup({ hint: 'Латиница и цифры' })
    const hint = wrapper.get('.mu-hint')
    expect(wrapper.get('input').attributes('aria-describedby')).toBe(hint.attributes('id'))
  })

  it('ошибка: aria-invalid и подсказка, и ошибка в aria-describedby', () => {
    const wrapper = setup({ hint: 'Латиница и цифры', error: 'Ошибка: минимум 3 символа' })
    const input = wrapper.get('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    const ids = input.attributes('aria-describedby')!.split(' ')
    expect(ids).toEqual([
      wrapper.get('.mu-hint').attributes('id'),
      wrapper.get('.mu-error').attributes('id'),
    ])
    expect(wrapper.get('.mu-error').text()).toBe('Ошибка: минимум 3 символа')
  })

  it('сохраняет собственный aria-describedby', () => {
    const wrapper = setup({ hint: 'Подсказка' }, { 'aria-describedby': 'extra' })
    const ids = wrapper.get('input').attributes('aria-describedby')!.split(' ')
    expect(ids[0]).toBe('extra')
    expect(ids).toHaveLength(2)
  })

  it('передаёт type, placeholder и disabled', () => {
    const input = setup({ type: 'email', placeholder: 'name@example.com', disabled: true }).get(
      'input',
    )
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('placeholder')).toBe('name@example.com')
    expect(input.attributes()).toHaveProperty('disabled')
  })

  it('атрибуты и обработчики идут на input, class и style — на обёртку', async () => {
    let blurred = false
    const wrapper = setup(
      {},
      {
        name: 'login',
        autocomplete: 'username',
        class: 'custom',
        style: 'max-width: 200px',
        onBlur: () => (blurred = true),
      },
    )
    const input = wrapper.get('input')
    expect(input.attributes('name')).toBe('login')
    expect(input.attributes('autocomplete')).toBe('username')
    expect(input.classes()).not.toContain('custom')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['mu-field', 'custom']))
    expect(wrapper.attributes('style')).toContain('max-width')
    await input.trigger('blur')
    expect(blurred).toBe(true)
  })

  it('focus() из ref фокусирует поле', () => {
    const wrapper = setup()
    wrapper.vm.focus()
    expect(document.activeElement).toBe(wrapper.get('input').element)
  })

  describe('доступность (axe)', () => {
    it('обычное поле', async () => {
      expect(await axe(setup().element)).toHaveNoViolations()
    })

    it('с подсказкой и ошибкой', async () => {
      const wrapper = setup({ hint: 'Латиница и цифры', error: 'Ошибка: минимум 3 символа' })
      expect(await axe(wrapper.element)).toHaveNoViolations()
    })

    it('недоступное', async () => {
      expect(await axe(setup({ disabled: true }).element)).toHaveNoViolations()
    })
  })
})
