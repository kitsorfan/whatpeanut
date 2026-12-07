import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import { supportsWebGL } from '../hooks';
import type { NutId } from '../lib/nuts';

// three.js is big: load it after the calculator is already usable.
const NutScene = lazy(() => import('../three/NutScene'));

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    // Without WebGL the CSS gradient underneath still looks fine on its own.
    return this.state.failed ? null : this.props.children;
  }
}

/** Fixed full-screen layer behind the page: CSS gradient + the 3D nut field. */
export function Background({ nut, celebrate }: { nut: NutId; celebrate: number }) {
  const [webgl] = useState(supportsWebGL);
  return (
    <div className="bg" aria-hidden="true">
      {webgl && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <NutScene nut={nut} celebrate={celebrate} />
          </Suspense>
        </SceneErrorBoundary>
      )}
      <div className="bg-vignette" />
    </div>
  );
}
