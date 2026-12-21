const pairs = [
  ['original', '161723 26273b 42334d 855573 d4a1bc f6edf4', 'fff8f6 f5dee3 e4c0d0 c48aa5 88556c 362c3b'],
  ['rose veil', '181722 2b263a 4b324b 905373 dba0ba f9edf3', 'fff7f6 f7dce2 e9bbcc cb85a0 8c5066 392b38'],
  ['petal pink', '181724 2b283d 4c3853 925a7c dca7c5 faeff6', 'fff9f8 f8e1e9 eac5d7 cc8eac 8d5571 392d3e'],
  ['silk blush', '191823 2c2839 4c3648 91596c deabb8 faefef', 'fff9f4 f8dfe0 e9bfc5 cd8d9a 8e535e 3a2c35'],
  ['peach pearl', '191822 2b293a 493843 905d69 ddafb5 f9efee', 'fff9f2 f7e0dc e9c2be ca8f93 8b555b 392e34'],
  ['linen rose', '191a26 2c2c3d 473b4f 896172 d8afbf f8f1f4', 'fffbf7 f5e4e5 e5cace c294a1 835966 382f39'],
  ['dusty mauve', '171822 27283a 40354a 805872 cea3bb f4edf3', 'fcf7f6 f0dce2 dabccc bb869f 80546a 342c39'],
  ['lilac mist', '161726 272840 413658 805983 cca8d0 f5eef9', 'fdf8fa f1dfea dfc2dc bb8ab4 805579 332c40'],
  ['violet dusk', '151625 24253f 403155 81527d cea0c8 f4ebf8', 'fdf6f8 f1dae6 dfb9d6 bf83af 835074 34293e'],
  ['plum satin', '141520 242437 432e49 884e70 d59bb9 f6eaf2', 'fff6f5 f4d9e0 e3b7ca c680a0 884e68 352938'],
]
const daily = [
  [0, 9],
  [4, 8],
  [6, 7],
  [8, 1],
  [10, 2],
  [12, 0],
  [14, 5],
  [16, 4],
  [18, 3],
  [20, 6],
  [22, 8],
  [24, 9],
]
// Each month's pair is independent of the ten daily pairs.
// Each theme lists base, midtone, shade, pigment, accent and ink.
const almanac = [
  [
    'pearl lavender',
    '151827 272e46 484967 797baf bfc7f7 f0f1ff',
    'fbfaff e6e6f5 c9c9e7 9d9fc9 575e8c 30344b',
  ],
  ['powder rose', '191522 302438 58354e a3537c f0a7c2 ffedf5', 'fff7f6 fbdce5 f1b5ca d87e9e 903d60 412735'],
  ['soft lilac', '18162a 2d2748 523e6d 946bbb d9b3fa f8eeff', 'fff9ff f1def9 d6b7e9 b387d0 754691 39294c'],
  [
    'porcelain pink',
    '191c2a 303044 51435a 9c728c f1c3d6 fff6fa',
    'fffdfb f9ebef efd5de d4a1b4 88566f 3c303d',
  ],
  ['silk blush', '181824 30283b 573949 a75f79 eeb0c0 fff0f2', 'fff9f6 f9dce0 eebabe d77c8f 96455a 402938'],
  ['peach pearl', '171b28 302e41 553f4b a66c70 f6bdab fff2eb', 'fffaf1 fbe3cf f3c4ab db957f 90513e 403039'],
  [
    'champagne ivory',
    '161c2a 2c3244 4e4851 a48572 f6d6a2 fff7eb',
    'fffdf3 f9ebd1 ebd3aa cda46b 815d29 38343a',
  ],
  ['apricot rose', '191824 32283c 5a3b49 b36668 ffaf9d fff0ec', 'fff6eb ffdbc7 f2ab9e e17f72 994939 422a32'],
  ['dusty mauve', '161925 292a3b 494056 86637e d1adc9 f5eff7', 'fbf7f7 ebdce5 d3b8cc b187a3 79506d 382d40'],
  ['vintage rose', '171621 302336 523245 974e66 e49aaa fdebef', 'fff6f1 f1d4d5 dba4ae ba687e 84394e 412632'],
  ['muted plum', '131420 232137 402e50 784977 c497cd f2e7f6', 'fcf6fc e8d6e9 c6a6d1 986da6 694274 35253f'],
  ['rose quartz', '181829 302a44 553e61 a0699a edb4e0 fff0fd', 'fff9fb f8deef edbfdf d58cbf 8c4979 402c46'],
]
// Convert through linear sRGB so the swatch codes match the blended colours.
function lab(hex: string) {
  const [r, g, b] = hex
    .replace(/^#/, '')
    .match(/../g)!
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
function hex([L, a, b]: number[]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return (
    '#' +
    [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
      .map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
      .map((v) =>
        Math.round(255 * Math.max(0, Math.min(1, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
const colors = pairs.map(([, dark, light]) => (dark + ' ' + light).split(' ').map(lab))
const mix = (a: number[][], b: number[][], t: number) =>
  a.map((c, i) => c.map((v, j) => v + (b[i][j] - v) * t))
function sample(stops: number[][], x: number) {
  const i = stops.findIndex(([at], i) => i > 0 && at >= x)
  const [start, a] = stops[i - 1],
    [end, b] = stops[i]
  const u = (x - start) / (end - start)
  const t = u * u * (3 - 2 * u)
  return { values: mix(colors[a], colors[b], t), a, b, t }
}
const monthly = almanac.map(([, dark, light]) => (dark + ' ' + light).split(' ').map(lab))

export function palette(minutes: number, monthPosition: number, dark: boolean) {
  const phase = (monthPosition + 12) % 12
  const i = Math.floor(phase),
    u = phase - i
  const annual = mix(monthly[i], monthly[(i + 1) % 12], u * u * (3 - 2 * u))
  const day = sample(daily, minutes / 60)
  const combined = mix(day.values, annual, 0.15)
  // Keep cool blue-violet shadows, even at the peach and champagne peaks.
  for (const tone of combined.slice(0, 4)) tone[2] = Math.min(tone[2], -0.03)
  const [base, mid, shade, pigment, accent, ink] = combined.slice(dark ? 0 : 6).map(hex)
  const tint = (from: string, to: string, t: number) => hex(mix([lab(from)], [lab(to)], t)[0])
  return {
    'c-bg-1': base,
    'c-bg-2': mid,
    'c-bg-3': shade,
    'c-bg-4': pigment,
    'c-ink': ink,
    'c-muted': tint(ink, base, dark ? 0.17 : 0.16),
    'c-accent': tint(accent, ink, dark ? 0.18 : 0.39),
    'c-error': dark ? '#ffc5d2' : '#70263e',
    'c-surface': dark ? mid + 'e8' : base + 'd9',
    'c-border': ink + '36',
    edge: tint(ink, base, 0.29),
    halo: dark ? shade + '6b' : base + '90',
    'canvas-wall': dark ? mid : tint(mid, shade, 0.31),
    'canvas-floor': dark ? shade : base,
    'line-low': dark ? '#f2b3d2' : '#7e3255',
    'line-high': dark ? '#bfcdff' : '#324980',
  }
}
