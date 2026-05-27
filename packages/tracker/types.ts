export interface DOMEventMetadata {
  elementId?: string
  className?: string
  tagName?: string
  text?: string
  inputValue?: string
  [key: string]: any
}

export type TrackingEvent =
  | { type: "page:loaded"; payload: { url: string; timestamp: number } }
  | { type: "page:navigated"; payload: { from: string; to: string; timestamp: number } }
  | { type: "mfe:mounted"; payload: { name: string; timestamp: number } }
  | { type: "browser:click"; payload: { timestamp: number; metadata?: DOMEventMetadata } }
  | {
      type: "browser:submit"
      payload: {
        timestamp: number
        formData?: Record<string, string>
        submittedVia?: string
        metadata?: DOMEventMetadata
      }
    }
  | { type: "browser:navigation"; payload: { timestamp: number; metadata?: DOMEventMetadata } }
  | { type: "artist:viewed"; payload: { id: string; name: string; timestamp: number } }
  | { type: "release:viewed"; payload: { id: string; title: string; timestamp: number } }
  | { type: "recording:played"; payload: { id: string; title: string; timestamp: number } }
