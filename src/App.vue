<script setup lang="ts">
import FormGenerator from './components/form-generator/FormGenerator.vue';
import type { Schema } from './components/form-generator/types';

const formSchema: Schema = {
  fields: [
    { type: 'text', label: 'Имя', model: 'name', required: true },
    { type: 'password', label: 'Пароль', model: 'password', required: true, minLength: 6 },
    { type: 'checkbox', label: 'Согласен с условиями', model: 'terms', required: true },
  ]
};

const handleFormSubmit = (model: Record<string, string | boolean>) => {
  console.log('Данные формы:', model);
  alert(JSON.stringify(model, null, 2));
};
</script>

<template>
  <div class="container">
    <FormGenerator :schema="formSchema" submitLabel="Регистрация" @submit="handleFormSubmit" />
  </div>
</template>


<style scoped lang="scss">
.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
</style>