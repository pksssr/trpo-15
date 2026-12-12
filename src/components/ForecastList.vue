<script setup>
defineProps({ days: { type: Array, required: true } });
const formatDate = (value) => new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`));
</script>
<template><div class="forecast"><article v-for="day in days" :key="day.date" class="forecast-day"><strong>{{ formatDate(day.date) }}</strong><div class="weather-icon" style="font-size:25px;margin:8px 0">{{ day.icon }}</div><span>{{ day.description }}</span><strong style="margin-top:10px">{{ Math.round(day.max) }}° / {{ Math.round(day.min) }}°</strong></article></div></template>
