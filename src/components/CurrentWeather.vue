<script setup>
defineProps({ current: { type: Object, required: true }, description: { type: String, required: true }, icon: { type: String, required: true }, cityName: { type: String, required: true } });
</script>
<template><article class="card"><span class="eyebrow">Сейчас · {{ cityName }}</span><div class="split" style="margin-top:18px"><div><div class="temperature">{{ Math.round(current.temperature_2m) }}°</div><p class="muted">{{ description }}</p></div><div class="weather-icon" aria-hidden="true">{{ icon }}</div></div><div class="stats" style="margin-bottom:0"><div class="stat"><strong>{{ current.wind_speed_10m }}</strong><span>м/с · ветер</span></div><div class="stat"><strong>{{ current.weather_code }}</strong><span>weather code</span></div></div></article></template>
