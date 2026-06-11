// plugins/chartjs.client.ts
// Registers all required Chart.js components globally.
// The ".client.ts" suffix tells Nuxt to only run this on the browser (not SSR),
// because Chart.js requires the DOM/Canvas API.

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

export default defineNuxtPlugin(() => {
  // Register each Chart.js component we'll use across the app
  ChartJS.register(
    CategoryScale,  // X-axis type for category labels
    LinearScale,    // Y-axis type for numeric values
    PointElement,   // Data points on line charts
    LineElement,    // Line segments between points
    BarElement,     // Bar rectangles
    ArcElement,     // Pie/doughnut slices
    Title,          // Chart title plugin
    Tooltip,        // Hover tooltips
    Legend,         // Chart legend
    Filler,         // Area fill under line charts
  )
})
