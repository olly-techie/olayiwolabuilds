import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/**
 * Keeps a WebGL/WASM failure inside the 3D section. Without this, a blocked
 * WASM module or a lost GPU context unmounts the whole React tree and leaves a
 * blank page — the rest of the portfolio has no reason to disappear with it.
 */
export default class SceneBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("3D scene failed to load", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
