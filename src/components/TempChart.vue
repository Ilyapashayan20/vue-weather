<template>
  <div class="chart-wrapper">
    <canvas ref="canvasElmt"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip } from 'chart.js'

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip)

const props = defineProps({
  labels: { type: Array, required: true },
  temps: { type: Array, required: true },
  isDark: { type: Boolean, default: false },
})

const canvasElmt = ref(null)
let chartInstance = null

function buildChart() {
  if (chartInstance) chartInstance.destroy()
  const textColor = props.isDark ? '#8b949e' : '#6c757d'
  const gridColor = props.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'

  chartInstance = new Chart(canvasElmt.value, {
    type: 'line',
    data: {
      labels: props.labels,
      datasets: [
        {
          data: props.temps,
          borderColor: '#4a90e2',
          backgroundColor: 'rgba(74,144,226,0.15)',
          borderWidth: 2,
          pointBackgroundColor: '#4a90e2',
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.parsed.y}°C`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { size: 11 } },
          grid: { color: gridColor },
        },
        y: {
          ticks: {
            color: textColor,
            font: { size: 11 },
            callback: (v) => `${v}°`,
          },
          grid: { color: gridColor },
        },
      },
    },
  })
}

onMounted(() => buildChart())
onBeforeUnmount(() => chartInstance && chartInstance.destroy())
watch(() => [props.labels, props.temps, props.isDark], () => buildChart(), { deep: true })
</script>

<style scoped>
.chart-wrapper {
  position: relative;
  height: 200px;
  width: 100%;
}
</style>
