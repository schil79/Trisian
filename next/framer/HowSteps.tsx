import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// "How we take it from here." Four isometric icons above numbered circles on
// one line. In view, the line draws left to right, a dot rides it, and each
// circle fills as the line reaches it. Loops gently. Stacks on phones.

const STEPS = [
    { t: "Map", b: "We start with a free qualification: a conversation about your setup and the rules you answer to, ending in a short written report. If we look like a fit, a paid deep dive follows, credited back if you sign with us. It ends with a written assessment (where you stand, which plan fits, the gaps to close) and a formal proposal." },
    { t: "Build", b: "We design your Safe Workspace around your applications, your industry’s rules and how you plan to grow." },
    { t: "Move", b: "We start with a pilot group. Your users test it and your team signs off, then we cut everyone over and train them. Coming off Citrix or an on-premises VDI? This is the step where we move you." },
    { t: "Run", b: "We run it: monitoring, patching, security and tuning. Our service desk, Level 1 to 3, handles the rest." },
]

const C = { plum: "#4C205F", ink: "#252328", pale: "#D1CFFF", lavDeep: "#8075FF" }
const DRAW = 3000
const CYCLE = 7000

const CSS = `
.ths{--ih:200px;--node:44px;position:relative;width:100%;font-family:Graphik,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;color:${C.ink}}
.ths *{box-sizing:border-box}
.ths ol{list-style:none;margin:0;padding:0;position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:32px}
.ths .trk,.ths .fil{position:absolute;left:12.5%;right:12.5%;top:calc(var(--ih) + 24px + var(--node)/2);height:2px;margin-top:-1px;border-radius:2px}
.ths .trk{background:${C.pale}}
.ths .fil{background:${C.plum};transform-origin:left;transform:scaleX(0)}
.ths .dot{position:absolute;left:12.5%;top:calc(var(--ih) + 24px + var(--node)/2);width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:${C.plum};box-shadow:0 0 0 6px rgba(76,32,95,.14);opacity:0;z-index:2}
.ths li{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}
.ths .ic{height:var(--ih);width:100%;display:flex;align-items:flex-end;justify-content:center;margin-bottom:24px}
.ths .ic img{max-height:100%;max-width:100%;width:auto;height:auto;object-fit:contain;display:block;transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.ths li:hover .ic img{transform:translateY(-8px) scale(1.04) rotate(-1.5deg)}
.ths .nd{position:relative;z-index:3;width:var(--node);height:var(--node);border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px ${C.pale};display:grid;place-items:center}
.ths .nd:before{content:"";position:absolute;inset:0;border-radius:50%;background:${C.plum};transform:scale(0);transition:transform .25s cubic-bezier(.2,.7,.2,1)}
.ths .nd b{position:relative;font-weight:600;font-size:17px;color:${C.plum};transition:color .15s .08s}
.ths .nd.on:before{transform:scale(1)}
.ths .nd.on b{color:#fff}
.ths .tx{margin-top:24px}
.ths h3{margin:0;font-size:26px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:${C.ink};transition:color .2s}
.ths li:hover h3{color:${C.lavDeep}}
.ths p{margin:10px 0 0;font-size:17px;line-height:1.55;color:rgba(37,35,40,.78)}
.ths.st{--ih:120px;--node:40px}
.ths.st ol{grid-template-columns:1fr;gap:44px;padding-left:64px}
.ths.st .trk,.ths.st .fil{left:20px;right:auto;top:calc(var(--ih)/2);bottom:auto;height:calc(100% - var(--ih)/2 - 60px);width:2px;margin:0 0 0 -1px}
.ths.st .fil{transform-origin:top;transform:scaleY(0)}
.ths.st .dot{left:20px;top:calc(var(--ih)/2)}
.ths.st li{align-items:flex-start;text-align:left}
.ths.st .ic{justify-content:flex-start;margin-bottom:0}
.ths.st .nd{position:absolute;left:-64px;top:calc(var(--ih)/2 - var(--node)/2)}
.ths.st .tx{margin-top:12px}
.ths.st h3{font-size:22px}
.ths.st p{font-size:16px}
@media (prefers-reduced-motion:reduce){.ths .nd:before,.ths .nd b,.ths .ic img{transition:none}}
`

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export function HowSteps(props) {
    const imgs = [props.icon1, props.icon2, props.icon3, props.icon4]
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const ref = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1100)
    const [p, setP] = React.useState(isCanvas ? 1 : 0) // 0..1 progress of the draw
    React.useEffect(() => {
        const el = ref.current
        if (!el || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver((es) => setW(es[0].contentRect.width))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    React.useEffect(() => {
        if (isCanvas || typeof window === "undefined") return
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(1); return }
        const el = ref.current
        if (!el) return
        let raf = 0, start = 0, visible = false
        const tick = (now: number) => {
            if (!start) start = now
            const e = (now - start) % CYCLE
            setP(e < 400 ? 0 : Math.min(1, (e - 400) / DRAW))
            raf = visible ? requestAnimationFrame(tick) : 0
        }
        const io = new IntersectionObserver(([en]) => {
            visible = en.isIntersecting
            if (visible && !raf) { start = 0; raf = requestAnimationFrame(tick) }
        }, { threshold: 0.3 })
        io.observe(el)
        return () => { io.disconnect(); cancelAnimationFrame(raf) }
    }, [isCanvas])
    const st = w < 720
    const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
    const dotOp = p <= 0 || p >= 1 ? 0 : 1
    const fillStyle = st ? { transform: `scaleY(${ease})` } : { transform: `scaleX(${ease})` }
    const dotStyle = st
        ? { opacity: dotOp, top: `calc(var(--ih) / 2 + ${ease} * (100% - var(--ih) / 2 - 60px))` }
        : { opacity: dotOp, left: `calc(12.5% + ${ease} * 75%)` }
    return (
        <div ref={ref} className={"ths" + (st ? " st" : "")}>
            <style>{CSS}</style>
            <ol>
                <i className="trk" aria-hidden="true" />
                <i className="fil" aria-hidden="true" style={fillStyle} />
                <i className="dot" aria-hidden="true" style={dotStyle} />
                {STEPS.map((s, k) => (
                    <li key={s.t}>
                        <div className="ic" aria-hidden="true">
                            {imgs[k] && imgs[k].src ? <img src={imgs[k].src} srcSet={imgs[k].srcSet} alt="" loading="lazy" /> : null}
                        </div>
                        <span className={"nd" + (p > 0 && ease >= k / 3 - 0.001 ? " on" : "")} aria-hidden="true"><b>{k + 1}</b></span>
                        <div className="tx">
                            <h3><span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{k + 1}. </span>{s.t}</h3>
                            <p>{s.b}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    )
}

addPropertyControls(HowSteps, {
    icon1: { type: ControlType.ResponsiveImage, title: "Map icon" },
    icon2: { type: ControlType.ResponsiveImage, title: "Build icon" },
    icon3: { type: ControlType.ResponsiveImage, title: "Move icon" },
    icon4: { type: ControlType.ResponsiveImage, title: "Run icon" },
})
