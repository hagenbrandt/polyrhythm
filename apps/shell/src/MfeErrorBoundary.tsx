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
    return { failed: true, error }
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
