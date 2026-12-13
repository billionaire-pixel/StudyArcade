// Original sequences. MIDI pitches in four eight-bar phrases with overlapping releases.
export const tracks = ['Porch lanterns', 'Paper boats', 'Plum blossom', 'Last train home']
export const scenes = ['Off', 'Random music', ...tracks, 'Rain', 'Ocean', 'Forest', 'Café']
export const programs = [
  {
    bpm: 70,
    key: 0,
    bass: [41, 40, 38, 36, 41, 40, 38, 43],
    line: [72, 76, 79, 76, 74, 71, 67, 64, 69, 72, 76, 74, 67, 64, 62, 60],
  },
  {
    bpm: 62,
    key: 2,
    bass: [36, 40, 41, 43, 45, 40, 38, 43],
    line: [67, 72, 74, 76, 71, 67, 64, 62, 65, 69, 72, 76, 74, 71, 69, 67],
  },
  {
    bpm: 74,
    key: -2,
    bass: [45, 41, 36, 43, 38, 41, 45, 43],
    line: [69, 72, 76, 79, 81, 76, 72, 69, 67, 64, 67, 72, 74, 79, 76, 74],
  },
  {
    bpm: 65,
    key: -3,
    bass: [38, 43, 40, 45, 41, 43, 36, 36],
    line: [65, 69, 72, 74, 71, 67, 62, 59, 64, 67, 71, 74, 72, 69, 67, 64],
  },
]
const chords: Record<number, number[]> = {
  36: [55, 59, 64, 67],
  38: [57, 60, 65, 69],
  40: [55, 59, 62, 67],
  41: [57, 60, 64, 67],
  43: [53, 59, 62, 69],
  45: [55, 60, 64, 69],
}
export const pickNext = (i: number, rand = Math.random()) =>
  (i + 1 + Math.floor(rand * (tracks.length - 1))) % tracks.length
export function notes(id: number, bar: number) {
  const { key, bass, line } = programs[id],
    root = bass[bar % 8],
    chord = chords[root],
    row = (bar % 8) * 2
  const rhythm = [
    [0, root, 3.8, 0.115],
    [0.48, chord[0], 2, 0.059],
    [1.01, chord[1], 2.2, 0.064],
    [1.52, chord[2], 2.2, 0.048],
    [2.5, chord[3], 1.8, 0.044],
    [3.06, chord[1], 1.9, 0.045],
  ]
  if (bar % 4 !== 3)
    rhythm.push([0.02, line[row], 2.2, 0.1], [bar % 3 ? 2 : 1.55, line[row + 1], 1.8, 0.081])
  else rhythm.push([0, line[row + 1], 3.4, 0.093])
  if (bar % 8 === 6 || bar % 8 === 2) rhythm.push([3.53, line[(row + 2) % 16], 1.1, 0.055])
  return rhythm.map(([offset, n, dur, gain]) => [offset, n + key, dur, gain])
}
export function perform(
  c: AudioContext,
  scene: string,
  index: number,
  level: number,
  onNext: (idx: number) => void,
) {
  const main = c.createGain(),
    tone = c.createBiquadFilter(),
    delay = c.createDelay(),
    wet = c.createGain()
  main.gain.value = 0
  tone.type = 'lowpass'
  tone.frequency.value = 1700
  tone.connect(main)
  delay.delayTime.value = 0.324
  wet.gain.value = 0.14
  tone.connect(delay).connect(wet).connect(main)
  main.connect(c.destination)
  const volume = (v: number) =>
    main.gain.setTargetAtTime(Math.min(1, Math.max(0, v)) * 0.72, c.currentTime, 0.12)
  volume(level)
  function play(at: number, n: number, len: number, strength: number, attack = 0.022) {
    for (const [ratio, weight] of [
      [1, 1],
      [2.002, 0.21],
      [3.001, 0.05],
    ]) {
      const osc = c.createOscillator(),
        g = c.createGain()
      osc.frequency.value = 440 * 2 ** ((n - 69) / 12) * ratio
      const end = at + len
      g.gain.setValueAtTime(0.00001, at)
      g.gain.linearRampToValueAtTime(strength * weight, at + attack)
      g.gain.exponentialRampToValueAtTime(0.00001, end)
      osc.connect(g).connect(tone)
      osc.start(at)
      osc.stop(end + 0.04)
    }
  }
  let next = c.currentTime + 0.04,
    bar = 0,
    id = index
  function fill() {
    if (next < c.currentTime) next = c.currentTime + 0.04
    while (next < c.currentTime + 1.7) {
      const at = next
      if (scene === 'Rain') {
        // Individual droplets across a pentatonic scale, without a white noise bed.
        play(
          at,
          [69, 72, 76, 79, 81][Math.floor(Math.random() * 5)],
          0.62 + Math.random(),
          0.012 + Math.random() * 0.033,
          0.05,
        )
        next += 0.15 + Math.random() * 0.56
      } else if (scene === 'Ocean' || scene === 'Forest') {
        const wave = scene === 'Ocean'
        const base = wave ? [36, 43, 48, 50] : [48, 55, 57, 64]
        base.forEach((n, i) => play(at + i * 0.28, n + (bar % 4 === 2 ? 5 : 0), 9, 0.055, 2.1))
        if (!wave) play(at + 0.8, [76, 79, 74, 72][bar % 4], 2.6, 0.034, 0.15)
        next += 4.8
      } else {
        const beat = 60 / programs[id].bpm
        for (const [o, n, l, g] of notes(id, bar))
          play(at + o * beat, n, l * beat, g, scene === 'Café' ? 0.075 : 0.027)
        next += beat * 4
        if (scene === 'Random music' && bar % 16 === 15) {
          id = pickNext(id)
          onNext(id)
        }
      }
      bar++
    }
  }
  fill()
  const h = setInterval(fill, 360)
  return {
    volume,
    stop() {
      clearInterval(h)
      main.gain.cancelScheduledValues(c.currentTime)
      main.gain.setTargetAtTime(0, c.currentTime, 0.052)
      setTimeout(() => {
        main.disconnect()
        tone.disconnect()
        delay.disconnect()
      }, 350)
    },
  }
}
