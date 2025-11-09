<script lang="ts" setup>
import {computed, defineProps, defineModel, reactive} from 'vue';
import type {Schema} from './types.ts';

type FormModel = Record<string, string | boolean>;

const props = defineProps<{
  schema: Schema;
  submitLabel?: string;
}>();

const emit = defineEmits<{
  (e: 'submit', model: FormModel): void
}>();

const model = defineModel<FormModel>({default: {}});
const errors = reactive<Record<string, string>>({});

const updateField = (modelKey: string, value: string | boolean) => {
  model.value = {...model.value, [modelKey]: value};
  validateField(modelKey, value);
}


// очень концептуальная мини-валидация
const validateField = (modelKey: string, value?: string | boolean) => {
  const field = props.schema.fields.find(f => f.model === modelKey);
  if (!field) return;

  const v = value ?? model.value[modelKey];
  let error = '';

  if (field.required) {
    if (field.type === 'checkbox') {
      if (v !== true) error = 'Необходимо согласие';
    } else if (v === '' || v === undefined || v === null) {
      error = 'Поле обязательно для заполнения';
    }
  }

  if (!error && field.minLength && typeof v === 'string' && v.length < field.minLength) {
    error = `Минимальная длина — ${field.minLength} символов`;
  }

  if (!error && field.pattern && typeof v === 'string' && !(new RegExp(field.pattern).test(v))) {
    error = 'Неверный формат';
  }

  errors[modelKey] = error;
}


const validateAll = () => {
  props.schema.fields.forEach(f => validateField(f.model));
}

const isValid = computed(() =>
    Object.values(errors).every(err => !err)
);

const handleSubmit = () => {
  validateAll();
  if (isValid.value) {
    emit('submit', model.value);
  }
}
</script>

<template>
  <form class="form" @submit.prevent="handleSubmit">
    <div
        v-for="field in schema.fields"
        :key="field.model"
        :class="[`form__field--${field.type}`]"
        class="form__field"
    >
      <label
          v-if="field.type !== 'checkbox'"
          :for="field.model"
          class="form__label"
      >
        {{ field.label }}
      </label>

      <input
          v-if="['text', 'email', 'password'].includes(field.type)"
          :id="field.model"
          :class="{ 'form__input--invalid': errors[field.model] }"
          :minlength="field.minLength"
          :pattern="field.pattern"
          :required="field.required"
          :type="field.type"
          :value="model[field.model] as string"
          class="form__input"
          @blur="validateField(field.model)"
          @input="updateField(field.model, ($event.target as HTMLInputElement).value)"
      />

      <select
          v-else-if="field.type === 'select'"
          :id="field.model"
          :class="{ 'form__select--invalid': errors[field.model] }"
          :required="field.required"
          :value="model[field.model] as string"
          class="form__select"
          @change="updateField(field.model, ($event.target as HTMLSelectElement).value)"
      >
        <option disabled hidden value="">Выберите...</option>
        <option v-for="option in field.options" :key="option" :value="option">
          {{ option }}
        </option>
      </select>

      <div v-else-if="field.type === 'checkbox'" class="form__checkbox-wrapper">
        <label class="form__checkbox">
          <input
              :id="field.model"
              :checked="model[field.model] as boolean"
              class="form__checkbox-input"
              type="checkbox"
              @change="updateField(field.model, ($event.target as HTMLInputElement).checked)"
          />
          <span class="form__checkbox-label">{{ field.label }}</span>
        </label>
        <p v-if="errors[field.model] && field.type === 'checkbox'" class="form__error">
          {{ errors[field.model] }}
        </p>
      </div>

      <p v-if="errors[field.model] && field.type !== 'checkbox'" class="form__error">
        {{ errors[field.model] }}
      </p>
    </div>

    <button class="form__submit" type="submit">
      {{ submitLabel || 'Отправить' }}
    </button>
  </form>
</template>

<style lang="scss" scoped>
@use '../../styles/_variables' as *;
@use '../../styles/_mixins' as *;

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  font-family: $font-main;
  min-width: 280px;
  max-width: 520px;

  &__field {
    display: flex;
    flex-direction: column;
    gap: 5px;

    &--checkbox {
      flex-direction: row;
      align-items: center;
    }
  }

  &__label {
    text-transform: uppercase;
    font-size: 32px;
  }

  &__input,
  &__select {
    width: 100%;
    outline: 1px $color-black solid;
    background: $color-white;
    color: $color-black;
    font-size: 16px;
    padding: 0.5rem;

    &:focus {
      outline: 2px black dashed;
    }

    &--invalid {
      outline-color: $color-red;
    }
  }

  &__checkbox-wrapper {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  &__checkbox {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__checkbox-input {
    width: 20px;
    height: 20px;
    border: 1px solid $color-black;
  }

  &__checkbox-label {
    font-size: 14px;
  }

  &__error {
    color: $color-red;
    font-size: 14px;
  }

  &__submit {
    border: 1px solid $color-black;
    background: transparent;
    color: $color-black;
    font-family: inherit;
    font-size: 32px;
    padding: 0.5rem 1rem;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: $color-black;
      color: $color-white;
      border-radius: 24px;
    }
  }

  @include media-sm() {
    &__input,
    &__select {
      font-size: 0.9rem;
    }
  }
}
</style>