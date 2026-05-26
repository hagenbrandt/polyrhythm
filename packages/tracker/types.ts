export type TrackingEvent =
  | { type: "page:loaded"; payload: { url: string; timestamp: number } }
  | { type: "mfe:mounted"; payload: { name: string; timestamp: number } }
  | { type: "click"; payload: { target: string; mfe: string; timestamp: number } }
  | { type: "scroll:depth"; payload: { percent: number; mfe: string } }
  | { type: "artist:viewed"; payload: { id: string; name: string } }
  | { type: "release:viewed"; payload: { id: string; title: string } }
  | { type: "recording:played"; payload: { id: string; title: string } }
