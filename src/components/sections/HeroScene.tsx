import { useEffect, useRef, useState } from 'react'
import { Lightbulb, LightbulbOff } from 'lucide-react'
import { SCENES, SCENE_SIZES, sceneSrc, sceneSrcSet } from '@/config/scenes'
import type { SceneRenderer } from '@/lib/sceneRenderer'
import { useLang } from '@/hooks/useLang'

const AUTO_MS = 8000

/**
 * Animated car scenes behind the headline. The first picture is plain HTML (fast first paint, works without WebGL);
 * the renderer loads after the page is ready and takes over.
 */
export function HeroScene() {
  const { t } = useLang()
  const canvas = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const renderer = useRef<SceneRenderer | null>(null)
  const [index, setIndex] = useState(0)
  const [lights, setLights] = useState(true)
  const [live, setLive] = useState(false)
  const [auto, setAuto] = useState(false)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cancelled = false
    let timer = 0
    const start = () => {
      timer = window.setTimeout(async () => {
        const { createSceneRenderer } = await import('@/lib/sceneRenderer')
        if (cancelled || !canvas.current) return
        renderer.current = createSceneRenderer(canvas.current, {
          still,
          onReady: () => {
            if (cancelled) return
            setLive(true)
            setAuto(!still)
          },
        })
      }, 300)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })

    const onScroll = () => renderer.current?.setScroll(Math.min(1, window.scrollY / window.innerHeight))
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('load', start)
      window.removeEventListener('scroll', onScroll)
      renderer.current?.destroy()
      renderer.current = null
      setLive(false)
    }
  }, [])

  useEffect(() => renderer.current?.show(index), [index, live])
  useEffect(() => renderer.current?.setLights(lights), [lights, live])
  // Changes scene by itself until the visitor picks one
  useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight * 0.6) setIndex((i) => (i + 1) % SCENES.length)
    }, AUTO_MS)
    return () => window.clearInterval(id)
  }, [auto])

  return (
    <div ref={box} className="hero-scene">
      <div className={`hero-picture ${lights || live ? '' : 'brightness-[.25]'}`}>
        {/* Without WebGL the buttons simply swap this picture */}
        <img
          src={sceneSrc(SCENES[live ? 0 : index].id)}
          srcSet={sceneSrcSet(SCENES[live ? 0 : index].id)}
          sizes={SCENE_SIZES}
          width={1600}
          height={1000}
          alt={t('hero.videoLabel')}
          {...{ fetchpriority: 'high' }}
          decoding="async"
        />
        <canvas ref={canvas} aria-hidden className={live ? 'opacity-100' : 'opacity-0'} />
      </div>
      <div className="absolute bottom-3 right-4 z-10 flex items-center gap-1.5 sm:bottom-8 md:right-24 sm:gap-2">
        <div role="group" aria-label={t('hero.scenes.label')} className="glass flex rounded-full p-1">
          {SCENES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                setAuto(false)
                setIndex(i)
              }}
              className={`relative overflow-hidden rounded-full px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:py-1.5 ${i === index ? 'bg-white/15 text-white' : 'text-mist-300 hover:text-white'}`}
            >
              {auto && i === index && <span key={index} className="scene-progress" style={{ animationDuration: `${AUTO_MS}ms` }} aria-hidden />}
              <span className="relative">{t(`hero.scenes.${s.id}`)}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setLights((v) => !v)}
          aria-label={t(lights ? 'hero.lightsOff' : 'hero.lightsOn')}
          title={t(lights ? 'hero.lightsOff' : 'hero.lightsOn')}
          className={`grid h-9 w-9 place-items-center rounded-full border transition-all duration-300 ${lights ? 'border-ev/50 bg-ev/20 text-ev shadow-glow' : 'border-white/15 bg-night-900/70 text-mist-300'}`}
        >
          {lights ? <Lightbulb size={17} aria-hidden /> : <LightbulbOff size={17} aria-hidden />}
        </button>
      </div>
    </div>
  )
}
