import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildForecastUrl, mapForecastDays, parseCitiesCsv, validateForecast, weatherDescription } from '../src/domain/weather.js';

const citiesCsv = await readFile(new URL('../src/data/cities.csv', import.meta.url), 'utf8');
const apiFields = JSON.parse(await readFile(new URL('../src/data/api_fields.json', import.meta.url), 'utf8'));
const mock = JSON.parse(await readFile(new URL('../src/data/mock_forecast.json', import.meta.url), 'utf8'));
const codes = JSON.parse(await readFile(new URL('../src/data/weather_codes.json', import.meta.url), 'utf8'));

test('cities are parsed from the supplied CSV', () => {
  const cities = parseCitiesCsv(citiesCsv);
  assert.equal(cities.length, 6);
  assert.equal(cities[0].name, 'Москва');
  assert.equal(cities[0].latitude, 55.7558);
});

test('forecast URL uses selected city and only dataset fields', () => {
  const city = parseCitiesCsv(citiesCsv)[0];
  const url = buildForecastUrl(city, apiFields);
  assert.equal(url.hostname, 'api.open-meteo.com');
  assert.equal(url.searchParams.get('latitude'), '55.7558');
  assert.equal(url.searchParams.get('current'), apiFields.current.join(','));
  assert.equal(url.searchParams.get('daily'), apiFields.daily.join(','));
});

test('invalid city and malformed response are rejected', () => {
  assert.throws(() => buildForecastUrl(null, apiFields), /выберите город/i);
  assert.throws(() => validateForecast({ current: {} }), /текущие погодные значения/i);
});

test('mock response is valid and maps daily forecast', () => {
  const result = validateForecast(mock);
  const days = mapForecastDays(result, codes);
  assert.equal(days.length, 3);
  assert.equal(weatherDescription(3, codes), 'Пасмурно');
});
