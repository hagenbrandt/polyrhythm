import { Component, type ReactNode } from "react"

interface Props {
  name: string
  children: ReactNode
}

interface State {
  failed: boolean
  error: Error | null
}

export class MfeErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    console.error("[Shell] MFE Error caught:", error)
    return { failed: true, error }
  }

  componentDidCatch(error: Error) {
    console.error(`[Shell] ${this.props.name} failed:`, error.message)
    console.error("Stack:", error.stack)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="mfe-error">
          <p>⚠ {this.props.name} is unavailable</p>
          <small>{this.state.error?.message}</small>
        </div>
      )
    }
    return this.props.children
  }
}
