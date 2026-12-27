import ScrollVideo from '@/components/ScrollVideo'
import { media, shots } from '@/lib/media'

/** Chapter between hero and work: a sticky stage scrubbed by scroll.
 *  The stage carries the video; the fallback stills render for reduced
 *  motion and narrow viewports (CSS swaps them), so the chapter is never
 *  gated behind animation. */
export default function ScrollSequence() {
  return (
    <section className="scroll-sequence" id="signal" aria-labelledby="signal-title">
      <h2 className="screen-reader" id="signal-title">
        Signal — a scroll through the colour of the work
      </h2>
      <ScrollVideo src={media.motion.src} poster={media.motion.poster} shots={shots} />
    </section>
  )
}
