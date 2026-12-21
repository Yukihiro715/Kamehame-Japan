'use client'
import { useRef, useEffect } from 'react'
export function Reels({ ja }: { ja: boolean }) {
  const tx = (en: string, jp: string) => (ja ? jp : en)
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = rail.current
    if (!el) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      last = 0,
      direction = 1,
      x = 0
    let visible = false,
      manual = false,
      dragged = false
    let drag: { id: number; start: number; offset: number } | null = null
    function stop() {
      cancelAnimationFrame(frame)
      last = 0
    }
    function takeOver() {
      manual = true
      stop()
    }
    function move(t: number) {
      if (!el || manual || !visible || reduced.matches) return
      const max = Math.max(0, el.scrollWidth - el.clientWidth)
      if (last && max) {
        x = Math.min(
          max,
          Math.max(0, x + direction * 0.026 * Math.min(t - last, 80)),
        )
        if (x >= max) direction = -1
        if (x <= 0) direction = 1
        el.scrollLeft = x
      }
      last = t
      frame = requestAnimationFrame(move)
    }
    function update() {
      if (!el) return
      stop()
      if (manual || !visible || reduced.matches) return
      x = el.scrollLeft
      frame = requestAnimationFrame(move)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible && !drag) manual = false
      update()
    })
    observer.observe(el)
    function wheel(e: WheelEvent) {
      if (e.deltaX || e.shiftKey) takeOver()
    }
    function down(e: PointerEvent) {
      takeOver()
      dragged = false
      if (e.pointerType === 'mouse' && e.button === 0 && el)
        drag = { id: e.pointerId, start: e.clientX, offset: el.scrollLeft }
    }
    function slide(e: PointerEvent) {
      if (!el || !drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.start
      if (!dragged && Math.abs(dx) < 5) return
      if (!dragged) el.setPointerCapture(e.pointerId)
      dragged = true
      el.scrollLeft = drag.offset - dx
    }
    function up(e: PointerEvent) {
      if (drag?.id === e.pointerId) drag = null
    }
    function click(e: MouseEvent) {
      if (dragged && e.detail) {
        e.preventDefault()
        dragged = false
      }
    }
    function noDrag(e: DragEvent) {
      e.preventDefault()
    }
    el.addEventListener('pointerdown', down, { passive: true })
    el.addEventListener('touchstart', takeOver, { passive: true })
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('focusin', takeOver)
    el.addEventListener('dragstart', noDrag)
    el.addEventListener('click', click, true)
    window.addEventListener('pointermove', slide)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    reduced.addEventListener('change', update)
    return () => {
      observer.disconnect()
      stop()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('touchstart', takeOver)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('focusin', takeOver)
      el.removeEventListener('dragstart', noDrag)
      el.removeEventListener('click', click, true)
      window.removeEventListener('pointermove', slide)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      reduced.removeEventListener('change', update)
    }
  }, [])
  const reels = [
    [
      'Df4VrPmSEd4',
      'thecrazydaisy',
      tx('Tea ceremony in Kyoto', '京都の茶道体験'),
    ],
    [
      'DVxin4uE3HK',
      'shannon_savvytourist',
      tx('Making sushi in Asakusa', '浅草で寿司作り'),
    ],
    ['Db8F5ajz0v6', 'thetaemarie', tx('Sumo in Tokyo', '東京で相撲体験')],
    ['DIBUL4FTL_-', 'joanneffan', tx('Kimono in Arashiyama', '嵐山で着物散策')],
    [
      'DV5SblbkzjU',
      'shannon_savvytourist',
      tx('Ramen from scratch in Shibuya', '渋谷でラーメン作り'),
    ],
    [
      'Dg-Q0gQOF03',
      'thedadwin',
      tx('Making chopsticks in Kamakura', '鎌倉で箸作り'),
    ],
  ]
  return (
    <div className="igfeed" ref={rail}>
      {reels.map(([id, name, title]) => {
        const link = 'https://www.instagram.com/reel/' + id + '/'
        return (
          <article key={id}>
            <a target="_blank" rel="noopener noreferrer" href={link}>
              <img
                width="18"
                height="18"
                src="https://creators.kamehame-japan.com/social/instagram.svg"
                alt="Instagram"
              />
              <span>
                {title}
                <small>@{name}</small>
              </span>
            </a>
            <div className="igwindow">
              <a
                className="igTap"
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={title + ' · Instagram @' + name}
              />
              <iframe
                tabIndex={-1}
                scrolling="no"
                title={title + ' @' + name}
                src={link + 'embed/captioned/'}
                loading="lazy"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
            <a
              className="igopen"
              target="_blank"
              rel="noopener noreferrer"
              href={link}
            >
              {tx('View on Instagram', 'Instagramで投稿を見る')}
            </a>
          </article>
        )
      })}
    </div>
  )
}
