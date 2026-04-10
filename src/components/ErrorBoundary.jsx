import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          position: 'fixed', inset: 0, background: '#050510',
          color: '#ff6b6b', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontFamily: 'monospace', fontSize: 14,
          padding: 40, textAlign: 'center', flexDirection: 'column', gap: 12
        }}>
          <div>something broke in the 3D scene</div>
          <div style={{ color: '#888', fontSize: 12, maxWidth: 600 }}>
            {this.state.error?.message || String(this.state.error)}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: 16, padding: '8px 20px', background: '#222', color: '#fff', border: '1px solid #444', borderRadius: 6, cursor: 'pointer' }}
          >
            reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
