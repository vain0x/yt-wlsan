const prefix = "[yt-wlsan]"
const DEBUG = false
const QUIET = false

const rewriteAll = () => {
  // find all links like href="/watch?v=xyz&list=WL&index=1&pp="
  const elList = document.querySelectorAll("[href^='/watch'][href*='&list=WL'][href*='&index']")
  if (DEBUG) console.debug(prefix, "elements", ...elList)

  let n = 0 // number of elements processed
  for (const el of Array.from(elList)) {
    const href = el.href
    const url = URL.parse(href, ORIGIN)
    if (!url) {
      if (DEBUG) console.warn(prefix, "href parse error", href)
      continue
    }

    const v = url.searchParams.get("v")
    if (!v) {
      if (DEBUG) console.warn(prefix, "?v missing", href)
      continue
    }

    const newHref = `/watch?v=${encodeURIComponent(v)}`
    if (DEBUG) console.debug(prefix, "rewrite", href, "->", newHref)
    el.href = newHref
    n++
  }
  if (DEBUG) console.debug("run n=", n)
  if (!QUIET && n !== 0) console.log(prefix, `${n} link(s) rewritten`)
  return
}

const ORIGIN = "https://example.com"

// schedule works
{
  let q = null
  const enqueue = () => {
    if (q != null) {
      clearTimeout(q); q = null
    }
    q = setTimeout(() => {
      q = null; rewriteAll()
    }, 50)
  }

  // run on init
  enqueue()

  // run after any mutations
  const _observer = new MutationObserver(mutationList => {
    if (DEBUG) console.log("mutation detected", mutationList.length)
    enqueue()
  }).observe(document.body, { childList: true, subtree: true })
}
if (DEBUG) console.log(prefix, "loaded")
