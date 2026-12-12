<script setup>
import { computed, onMounted, ref } from 'vue';
import CitySelector from './components/CitySelector.vue';
import CurrentWeather from './components/CurrentWeather.vue';
import ForecastList from './components/ForecastList.vue';
import citiesCsv from './data/cities.csv?raw';
import { mapForecastDays, parseCitiesCsv, weatherDescription, weatherIcon } from './domain/weather.js';
import { useWeather } from './composables/useWeather.js';

const cities = parseCitiesCsv(citiesCsv);
const selectedCityName = ref('');
const selectedCity = computed(() => cities.find((city) => city.name === selectedCityName.value) ?? null);
const { data, loading, error, lastUpdated, mode, load, weatherCodes } = useWeather();
const days = computed(() => data.value ? mapForecastDays(data.value, weatherCodes) : []);
const description = computed(() => data.value ? weatherDescription(data.value.current.weather_code, weatherCodes) : '');
const icon = computed(() => data.value ? weatherIcon(data.value.current.weather_code) : '🌡️');

async function refresh(selectedMode = mode.value) {
  if (!selectedCity.value) { await load(null, selectedMode); return; }
  await load(selectedCity.value, selectedMode);
}
function onCityChange() { data.value = null; }
onMounted(() => { selectedCityName.value = cities[0]?.name ?? ''; });
</script>
<template>
  <header class="topbar"><div class="shell topbar-inner"><a class="brand" href="#top"><span class="brand-mark">W</span> Weather desk</a><nav class="nav"><a href="#weather">Погода</a><a href="#forecast">Прогноз</a></nav></div></header>
  <main id="top" class="shell main">
    <section class="hero"><span class="eyebrow">Практическая работа 15 · Open-Meteo</span><h1>Погода в городах России</h1><p>Выберите город из dataset, получите текущие условия и прогноз. Если внешний сервис недоступен, включите offline demo на локальном mock-файле.</p></section>
    <section class="panel"><div class="toolbar"><CitySelector v-model="selectedCityName" :cities="cities" :disabled="loading" @update:model-value="onCityChange" /><button type="button" :disabled="loading || !selectedCity" @click="refresh('live')">{{ loading && mode === 'live' ? 'Загрузка…' : 'Обновить погоду' }}</button><button class="button secondary" type="button" :disabled="loading || !selectedCity" @click="refresh('demo')">Демо-режим</button><button class="button ghost" type="button" :disabled="loading || !selectedCity" @click="refresh('live')">Повторить запрос</button></div><p class="notice">Города и координаты загружаются из `cities.csv`. Параметры запроса берутся из `api_fields.json`.</p></section>
    <section class="panel" id="weather"><div class="split"><h2>Текущие условия</h2><span v-if="lastUpdated" class="notice">Обновлено: {{ lastUpdated }} · {{ mode === 'demo' ? 'offline demo' : 'Open-Meteo' }}</span></div>
      <div v-if="!selectedCity" class="alert">Выберите город из списка.</div><div v-else-if="loading" class="alert info">Получаем прогноз для {{ selectedCity.name }}…</div><div v-else-if="error" class="alert">{{ error }}</div><div v-else-if="data" class="weather-main"><CurrentWeather :current="data.current" :description="description" :icon="icon" :city-name="selectedCity.name" /><div class="card"><h3>О запросе</h3><p class="muted">Текущие значения: температура, погодный код и скорость ветра. Временная зона передаётся по выбранному городу.</p><p class="notice" style="margin-top:18px">{{ selectedCity.latitude }}, {{ selectedCity.longitude }} · {{ selectedCity.timezone }}</p></div></div><div v-else class="empty">Нажмите «Обновить погоду» или включите демо-режим.</div>
    </section>
    <section v-if="data && !error" class="panel" id="forecast"><div class="split"><h2>Прогноз на несколько дней</h2><span class="notice">Данные daily из Open-Meteo</span></div><ForecastList :days="days" /></section>
    <section class="panel"><h2>Сценарии ошибок</h2><ul class="checklist"><li><span class="check">✓</span>Нет выбранного города — запрос не отправляется, показывается подсказка.</li><li><span class="check">✓</span>Сеть недоступна или HTTP-ответ неуспешен — выводится контролируемая ошибка.</li><li><span class="check">✓</span>Неполный JSON — проверка структуры переводит приложение в error.</li><li><span class="check">✓</span>Внешний API недоступен — локальный mock_forecast.json позволяет показать рабочий интерфейс.</li></ul></section>
  </main><footer class="footer"><div class="shell">Vue 3 · Composition API · Open-Meteo Forecast API</div></footer>
</template>
