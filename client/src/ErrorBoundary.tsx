import { Component, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error) { console.error("App crash:", err); }
  render() {
    if (this.state.err) {
      return (
        <pre style={{ position: "fixed", inset: 0, background: "#1a0000", color: "#ffdddd", padding: 12, font: "12px monospace", whiteSpace: "pre-wrap", overflow: "auto", margin: 0 }}>
          ⛔ APP CRASH{"\n"}{this.state.err.message}{"\n\n"}{this.state.err.stack}
        </pre>
      );
    }
    return this.props.children;
  }
}
