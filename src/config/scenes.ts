/** Hero scenes. Pictures and masks are made by `npm run scenes` (scripts/build-scenes.mjs). */
export type SceneId = 'studio' | 'garage' | 'winter'

export interface Scene {
  id: SceneId
  /** Lights on the car: [x, y, size, strength] — x/y in 0–1 of the picture. The first one is the glowing emblem. */
  lights: [number, number, number, number][]
  /** 1 = falling snow */
  snow: number
  /** How much the smoke / haze moves */
  haze: number
}

// The studio picture has extra dark space added on the left/top → convert from % of the original crop
const st = (x: number, y: number): [number, number] => [(160 + (x / 100) * 1997) / 2157, (100 + (y / 100) * 1248) / 1348]

/** The first one is the main cover */
export const SCENES: Scene[] = [
  {
    id: 'winter',
    lights: [[0.713, 0.566, 0.05, 1], [0.505, 0.53, 0.07, 1], [0.5, 0.622, 0.04, 0.6], [0.825, 0.535, 0.05, 0.9]],
    snow: 1,
    haze: 0.4,
  },
  {
    id: 'studio',
    lights: [[...st(12.5, 53.5), 0.05, 1], [...st(27, 51.3), 0.05, 0.75], [...st(4.8, 51.5), 0.035, 0.6], [...st(26.8, 57.8), 0.035, 0.7]],
    snow: 0,
    haze: 1,
  },
  {
    id: 'garage',
    lights: [[0.815, 0.503, 0.045, 0.9], [0.59, 0.473, 0.06, 0.9], [0.622, 0.559, 0.04, 0.7], [0.888, 0.482, 0.04, 0.7]],
    snow: 0,
    haze: 0.55,
  },
]

export const sceneSrc = (id: SceneId, w: 960 | 1600 = 1600) => `/images/scenes/${id}-${w}.webp`
export const sceneSrcSet = (id: SceneId) => `${sceneSrc(id, 960)} 960w, ${sceneSrc(id, 1600)} 1600w`
export const SCENE_SIZES = '(min-width:1280px) 62vw, 120vw'
