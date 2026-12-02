import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Trisian cookie consent. Nothing non-essential loads until the visitor accepts.
// - Google Analytics (GA4) loads only after "Accept", and only if a measurement ID is set.
// - Global Privacy Control is honored: GPC on means analytics stays off and the banner stays hidden.
// - Any link whose href contains "cookie-preferences" reopens the banner (the footer link).
//   Without JavaScript that link still lands on the Cookie Policy.

const KEY = "trisian-consent-v1"
const C = { plum: "#4C205F", ink: "#252328", pale: "#D1CFFF", lavDeep: "#8075FF" }

const CSS = `
.tcc{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:min(420px,calc(100vw - 32px));background:#fff;color:${C.ink};border:1px solid rgba(76,32,95,.3);border-radius:20px;box-shadow:0 18px 50px rgba(37,35,40,.18);padding:20px 20px 18px;font-family:Graphik,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;animation:tccIn .35s cubic-bezier(.2,.7,.2,1)}
.tcc *{box-sizing:border-box}
.tcc h2{margin:0 0 6px;font-size:17px;line-height:1.3;font-weight:600;color:${C.plum}}
.tcc p{margin:0;font-size:15px;line-height:1.5;color:rgba(37,35,40,.82)}
.tcc a{color:${C.plum};font-weight:600;text-decoration:underline;text-underline-offset:2px}
.tcc .row{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}
.tcc button{flex:1 1 140px;appearance:none;border-radius:999px;padding:12px 18px;font:600 15px/1 Graphik,"Helvetica Neue",Arial,sans-serif;cursor:pointer;transition:opacity .15s}
.tcc button:hover{opacity:.85}
.tcc button:focus-visible{outline:2px solid ${C.lavDeep};outline-offset:2px}
.tcc .yes{background:${C.plum};color:#fff;border:1px solid ${C.plum}}
.tcc .no{background:#fff;color:${C.plum};border:1px solid rgba(76,32,95,.3)}
@keyframes tccIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.tcc{animation:none}}
`

type Choice = "granted" | "denied" | null

function readChoice(): Choice {
    try {
        const v = window.localStorage.getItem(KEY)
        return v === "granted" || v === "denied" ? v : null
    } catch {
        return null
    }
}
function saveChoice(v: Choice) {
    try {
        if (v) window.localStorage.setItem(KEY, v)
    } catch {}
}
function gpcOn(): boolean {
    return typeof navigator !== "undefined" && (navigator as any).globalPrivacyControl === true
}

let gaLoaded = false
function loadGA(id: string) {
    if (gaLoaded || !id || !/^G-[A-Z0-9]+$/i.test(id)) return
    gaLoaded = true
    const w = window as any
    w.dataLayer = w.dataLayer || []
    w.gtag = function () {
        w.dataLayer.push(arguments)
    }
    w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" })
    w.gtag("js", new Date())
    w.gtag("config", id, { anonymize_ip: true })
    const s = document.createElement("script")
    s.async = true
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id)
    document.head.appendChild(s)
}
function stopGA() {
    const w = window as any
    if (typeof w.gtag === "function") w.gtag("consent", "update", { analytics_storage: "denied" })
    // Remove GA cookies already set on this domain.
    const host = location.hostname.replace(/^www\./, "")
    document.cookie.split(";").forEach((c) => {
        const name = c.split("=")[0].trim()
        if (/^_ga/.test(name)) {
            for (const d of ["", "; domain=" + host, "; domain=." + host]) {
                document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d
            }
        }
    })
}

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export function CookieConsent(props) {
    const { measurementId = "", policyHref = "/cookie-policy", previewOnCanvas = false } = props
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [open, setOpen] = React.useState(false)

    React.useEffect(() => {
        if (isCanvas || typeof window === "undefined") return
        const choice = readChoice()
        const wantsPrefs = /cookie-preferences/.test(location.search + location.hash)
        if (gpcOn() && !choice) saveChoice("denied")
        const effective = readChoice()
        if (effective === "granted") loadGA(measurementId)
        if (wantsPrefs || (!effective && !gpcOn())) setOpen(true)
        const onClick = (e: MouseEvent) => {
            const a = (e.target as HTMLElement)?.closest?.("a")
            if (a && /cookie-preferences/.test(a.getAttribute("href") || "")) {
                e.preventDefault()
                e.stopPropagation()
                setOpen(true)
            }
        }
        document.addEventListener("click", onClick, true)
        return () => document.removeEventListener("click", onClick, true)
    }, [isCanvas, measurementId])

    const decide = (v: "granted" | "denied") => {
        saveChoice(v)
        if (v === "granted") loadGA(measurementId)
        else stopGA()
        setOpen(false)
    }

    if (isCanvas && !previewOnCanvas) return <div style={{ width: 1, height: 1 }} />
    if (!open && !(isCanvas && previewOnCanvas)) return null

    return (
        <div className="tcc" role="dialog" aria-live="polite" aria-label="Cookie preferences" style={isCanvas ? { position: "relative", left: 0, bottom: 0 } : undefined}>
            <style>{CSS}</style>
            <h2>Cookies</h2>
            <p>
                We use essential cookies to run this site. With your OK, we also use Google Analytics to see how people use it. Details in our <a href={policyHref}>Cookie Policy</a>.
            </p>
            <div className="row">
                <button type="button" className="yes" onClick={() => decide("granted")}>
                    Accept analytics
                </button>
                <button type="button" className="no" onClick={() => decide("denied")}>
                    Decline
                </button>
            </div>
        </div>
    )
}

addPropertyControls(CookieConsent, {
    measurementId: { type: ControlType.String, title: "GA4 ID", placeholder: "G-XXXXXXXXXX", defaultValue: "" },
    policyHref: { type: ControlType.String, title: "Policy link", defaultValue: "/cookie-policy" },
    previewOnCanvas: { type: ControlType.Boolean, title: "Show on canvas", defaultValue: false },
})
