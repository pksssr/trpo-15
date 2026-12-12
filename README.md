# Практическая работа №15 — Vue Weather Manager

## Результат

Погодный менеджер на Vue 3 Composition API. Пользователь выбирает город из `cities.csv`, приложение формирует запрос к Open-Meteo, показывает текущую температуру, погодный код, ветер и дневной прогноз. Доступен offline demo на `mock_forecast.json`.

## Запуск

Требуется Node.js 20.19+ или 22.12+.

```bash
npm install
npm run dev
npm test
npm run build
```

Откройте `http://localhost:5173`. Для live-запроса требуется подключение к интернету; demo работает локально.

## Использование dataset

- `cities.csv` — список городов, координаты и часовые пояса; импортируется как raw CSV и преобразуется `parseCitiesCsv`.
- `api_fields.json` — точный список запрашиваемых current и daily полей.
- `weather_codes.json` — преобразование кода в текст и иконку.
- `mock_forecast.json` — локальный ответ для offline demo и unit tests.

## API

Пример URL (координаты для Москвы):

```text
https://api.open-meteo.com/v1/forecast?latitude=55.7558&longitude=37.6176&current=temperature_2m%2Cweather_code%2Cwind_speed_10m&daily=weather_code%2Ctemperature_2m_max%2Ctemperature_2m_min&timezone=Europe%2FMoscow&forecast_days=5&temperature_unit=celsius&wind_speed_unit=ms
```

Используются `current.temperature_2m`, `current.weather_code`, `current.wind_speed_10m` и массивы `daily.time`, `daily.temperature_2m_max`, `daily.temperature_2m_min`, `daily.weather_code`. Сначала проверяется `response.ok`, затем валидируется структура JSON.

## Архитектура

- `CitySelector` отправляет выбранный город родителю.
- `useWeather` хранит `data`, `loading`, `error`, `lastUpdated` и функцию `load`.
- `CurrentWeather` показывает текущие значения.
- `ForecastList` отображает дневные карточки.
- `weather.js` отвечает за CSV, URL, проверку ответа и форматирование погодных кодов.

## Проверки

- [x] Координаты не захардкожены в компонентах.
- [x] Параметры API берутся из api_fields.json.
- [x] URL создаётся через URLSearchParams.
- [x] HTTP-статус проверяется до чтения JSON.
- [x] Состояния loading и error отображаются явно.
- [x] Структура ответа проверяется перед рендером.
- [x] Текущая погода и прогноз вынесены в компоненты.
- [x] weather_code форматируется через weather_codes.json.
- [x] Есть повторная загрузка и время последнего успеха.
- [x] Offline demo использует mock_forecast.json.
- [x] Обрабатываются отсутствие города, сеть и неверный ответ.
- [x] Unit tests и production build проходят.
