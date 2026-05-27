import { eventBus } from "./bus"
import type { DOMEventMetadata } from "./types"

let lastEnterSubmittedForm: HTMLFormElement | null = null

function extractMetadata(target: Element): DOMEventMetadata {
  const metadata: DOMEventMetadata = {
    tagName: target.tagName.toLowerCase(),
    elementId: target.id || undefined,
    className: (target as HTMLElement).className || undefined,
  }

  if (
    target.tagName === "BUTTON" ||
    target.tagName === "A" ||
    (target as HTMLElement).textContent
  ) {
    const text = (target as HTMLElement).textContent?.trim().slice(0, 100)
    if (text) {
      metadata.text = text
    }
  }

  if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
    metadata.inputValue = (target as HTMLInputElement | HTMLTextAreaElement).value?.slice(0, 200)
  }

  return metadata
}

function extractFormData(form: HTMLFormElement): Record<string, string> {
  const data: Record<string, string> = {}

  const formData = new FormData(form)
  for (const [key, value] of formData.entries()) {
    data[key] = String(value).slice(0, 200)
  }

  return data
}

export function initGlobalEventCapture() {
  document.addEventListener(
    "click",
    (e) => {
      const target = e.target as HTMLElement
      if (!target || target.dataset.noTrack) return

      eventBus.publish({
        type: "browser:click",
        payload: {
          timestamp: Date.now(),
          metadata: extractMetadata(target),
        },
      })
    },
    true
  )

  document.addEventListener(
    "submit",
    (e) => {
      const form = e.target as HTMLFormElement
      if (!form || form.dataset.noTrack) return

      const submittedViaEnter = lastEnterSubmittedForm === form
      lastEnterSubmittedForm = null

      const formData = extractFormData(form)

      eventBus.publish({
        type: "browser:submit",
        payload: {
          timestamp: Date.now(),
          formData, // Put formData in main payload for visibility
          submittedVia: submittedViaEnter ? "enter" : "button",
          metadata: {
            tagName: "form",
            elementId: form.id,
            className: form.className,
          },
        },
      })
    },
    true
  )

  document.addEventListener(
    "keypress",
    (e) => {
      if (e.key === "Enter") {
        const target = e.target as HTMLElement
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
          const form = (target as HTMLInputElement).form || target.closest("form")
          if (form) {
            lastEnterSubmittedForm = form
          }
        }
      }
    },
    true
  )

  let previousUrl = window.location.href

  window.addEventListener("popstate", () => {
    const currentUrl = window.location.href
    if (previousUrl !== currentUrl) {
      eventBus.publish({
        type: "browser:navigation",
        payload: {
          timestamp: Date.now(),
          metadata: {
            from: previousUrl,
            to: currentUrl,
          },
        },
      })
      previousUrl = currentUrl
    }
  })

  const originalPushState = window.history.pushState
  window.history.pushState = function (...args) {
    const result = originalPushState.apply(window.history, args)
    const newUrl = window.location.href
    if (previousUrl !== newUrl) {
      eventBus.publish({
        type: "browser:navigation",
        payload: {
          timestamp: Date.now(),
          metadata: {
            from: previousUrl,
            to: newUrl,
          },
        },
      })
      previousUrl = newUrl
    }
    return result
  }

  eventBus.publish({
    type: "page:loaded",
    payload: {
      url: window.location.href,
      timestamp: Date.now(),
    },
  })
}
