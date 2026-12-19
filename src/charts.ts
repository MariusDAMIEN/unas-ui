/*
 * Unas Charts — dependency-free SVG charts (`@unas-ui/core/charts`).
 *
 * Theme tokens (`--chart-1…6`), glass tooltips, profile-aware entrance animations, keyboard exploration and a
 * complete accessible alternative (data table or list) for every chart.
 */
export { default as SgBarChart } from './components/SgBarChart.vue'
export { default as SgDonutChart } from './components/SgDonutChart.vue'
export { default as SgLineChart } from './components/SgLineChart.vue'
export { default as SgProgressRing } from './components/SgProgressRing.vue'
export { default as SgSparkline } from './components/SgSparkline.vue'
export {
  niceTicks,
  monotonePath,
  linearPath,
  areaPath,
  segments,
  makeFormatter,
  seriesColor,
  type Point,
  type ValueFormat,
} from './charts/scale'
export type { BarChartPoint, ChartSeries, DonutSegment } from './types'
