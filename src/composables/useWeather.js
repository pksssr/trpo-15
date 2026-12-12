import { ref } from 'vue';
import apiFields from '../data/api_fields.json';
import mockForecast from '../data/mock_forecast.json';
import weatherCodes from '../data/weather_codes.json';
import { buildForecastUrl, validateForecast } from '../domain/weather.js';

export function useWeather() {
  const data = ref(null);
  const loading = ref(false);
  const error = ref('');
  const lastUpdated = ref('');
  const mode = ref('live');

  async function load(city, selectedMode = mode.value) {
    if (!city) { error.value = 'Выберите город, чтобы загрузить погоду.'; data.value = null; return; }
    if (loading.value) return;
    loading.value = true;
    error.value = '';
    mode.value = selectedMode;
    try {
      let result;
      if (selectedMode === 'demo') {
        await new Promise((resolve) => setTimeout(resolve, 180));
        result = structuredClone(mockForecast);
      } else {
        const url = buildForecastUrl(city, apiFields);
        const response = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`Сервис погоды ответил с кодом ${response.status}.`);
        result = await response.json();
      }
      data.value = validateForecast(result);
      lastUpdated.value = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
    } catch (cause) {
      error.value = cause instanceof TypeError ? 'Не удалось связаться с сервисом. Проверьте подключение или включите демо-режим.' : (cause?.message || 'Не удалось загрузить прогноз.');
      data.value = null;
    } finally {
      loading.value = false;
    }
  }

  return { data, loading, error, lastUpdated, mode, load, weatherCodes };
}
