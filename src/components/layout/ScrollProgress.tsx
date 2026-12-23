import { m, useScroll, useSpring } from 'framer-motion'

/** Thin green line at the very top that shows how far down the page you are */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30 })
  return <m.div aria-hidden style={{ scaleX }} className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-ev shadow-glow" />
}
