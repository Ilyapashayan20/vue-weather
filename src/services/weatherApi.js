import axios from 'axios'

const KEY = import.meta.env.VITE_WEATHER_API_KEY
const OWM = 'https://api.openweathermap.org'

function getCachedLocation() {
  try {
    const data = JSON.parse(localStorage.getItem('user_location'))
    if (data?.lat && data?.lon && data?.name) {
      if (!data.ts || Date.now() - data.ts < 86400000) return data
    }
  } catch {}
  return null
}

function cacheLocation(loc) {
  localStorage.setItem('user_location', JSON.stringify({ ...loc, ts: Date.now() }))
}

export async function detectCity() {
  const cached = getCachedLocation()
  if (cached) return cached

  try {
    const { data } = await axios.get('http://ip-api.com/json', { timeout: 5000 })
    if (data.status === 'success' && data.city) {
      const loc = { name: data.city, lat: data.lat, lon: data.lon }
      cacheLocation(loc)
      return loc
    }
  } catch {}

  try {
    const pos = await new Promise((res, rej) =>
      navigator.geolocation
        ? navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
        : rej()
    )
    const { data } = await axios.get(`${OWM}/geo/1.0/reverse`, {
      params: { lat: pos.coords.latitude, lon: pos.coords.longitude, limit: 1, appid: KEY },
    })
    if (data[0]) {
      const loc = { name: data[0].name, lat: pos.coords.latitude, lon: pos.coords.longitude }
      cacheLocation(loc)
      return loc
    }
  } catch {}

  throw new Error('Could not detect location')
}

export async function searchCities(query) {
  const { data } = await axios.get(`${OWM}/geo/1.0/direct`, {
    params: { q: query, limit: 5, appid: KEY },
  })
  return data
}

export async function getWeather(lat, lon, lang = 'en') {
  const { data } = await axios.get(`${OWM}/data/2.5/weather`, {
    params: { lat, lon, appid: KEY, units: 'metric', lang },
  })
  return data
}

export async function getForecast(lat, lon, lang = 'en') {
  const { data } = await axios.get(`${OWM}/data/2.5/forecast`, {
    params: { lat, lon, appid: KEY, units: 'metric', lang },
  })
  return data
}
