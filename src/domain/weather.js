export function parseCitiesCsv(csv) {
  const [headerLine, ...lines] = String(csv).trim().split(/\r?\n/);
  if (!headerLine) return [];
  const headers = headerLine.split(';').map((value) => value.trim());
  return lines.filter(Boolean).map((line) => {
    const values = line.split(';');
    const row = Object.fromEntries(headers.map((key, index) => [key, values[index]?.trim() ?? '']));
    return { name: row.name, latitude: Number(row.latitude), longitude: Number(row.longitude), timezone: row.timezone };
  }).filter((city) => city.name && Number.isFinite(city.latitude) && Number.isFinite(city.longitude) && city.timezone);
}

export function buildForecastUrl(city, fields) {
  if (!city || !Number.isFinite(Number(city.latitude)) || !Number.isFinite(Number(city.longitude))) {
    throw new Error('Сначала выберите город из списка.');
  }
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(city.latitude));
  url.searchParams.set('longitude', String(city.longitude));
  url.searchParams.set('current', fields.current.join(','));
  url.searchParams.set('daily', fields.daily.join(','));
  url.searchParams.set('timezone', city.timezone);
  url.searchParams.set('forecast_days', '5');
  url.searchParams.set('temperature_unit', 'celsius');
  url.searchParams.set('wind_speed_unit', 'ms');
  return url;
}

export function validateForecast(data) {
  const current = data?.current;
  const daily = data?.daily;
  if (!current || !Number.isFinite(current.temperature_2m) || !Number.isFinite(current.weather_code) || !Number.isFinite(current.wind_speed_10m)) {
    throw new Error('Ответ API не содержит корректные текущие погодные значения.');
  }
  if (!daily || !Array.isArray(daily.time) || !Array.isArray(daily.temperature_2m_max) || !Array.isArray(daily.temperature_2m_min) || !Array.isArray(daily.weather_code)) {
    throw new Error('Ответ API содержит неполный прогноз на несколько дней.');
  }
  const length = daily.time.length;
  if (!length || daily.temperature_2m_max.length !== length || daily.temperature_2m_min.length !== length || daily.weather_code.length !== length) {
    throw new Error('Структура дневного прогноза не совпадает.');
  }
  return data;
}

export function weatherDescription(code, codes) {
  return codes[String(code)] ?? 'Неизвестные условия';
}

export function weatherIcon(code) {
  const value = Number(code);
  if (value === 0) return '☀️';
  if (value <= 2) return '🌤️';
  if (value === 3) return '☁️';
  if ([45, 48].includes(value)) return '🌫️';
  if (value >= 51 && value <= 67) return '🌧️';
  if (value >= 71 && value <= 77) return '❄️';
  if (value >= 80 && value <= 82) return '🌦️';
  if (value >= 95) return '⛈️';
  return '🌡️';
}

export function mapForecastDays(data, codes) {
  return data.daily.time.map((date, index) => ({
    date,
    min: data.daily.temperature_2m_min[index],
    max: data.daily.temperature_2m_max[index],
    code: data.daily.weather_code[index],
    description: weatherDescription(data.daily.weather_code[index], codes),
    icon: weatherIcon(data.daily.weather_code[index]),
  }));
}
