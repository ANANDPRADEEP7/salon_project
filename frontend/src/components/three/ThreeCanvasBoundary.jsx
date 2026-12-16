import React, { Component, Suspense, useState } from 'react';
import { detectWebGLSupport } from './webglSupport';

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function DefaultFallback({
  title = 'Luxury 3D Atelier',
  subtitle = 'Precision Craftsmanship',
  imageSrc = '/images/gallery/gallery-1.jpg',
}) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#C8A253]/20 bg-[#0A0A0D]">
      <img
        src={imageSrc}
        alt={title}
        className="h-full w-full object-cover opacity-55 luxury-photo-grade"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/45 to-transparent" />
      <div className="absolute bottom-6 left-6 right-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C8A253]">{subtitle}</p>
        <p className="mt-1 font-display text-lg font-bold tracking-wide text-[#F5F2EB]">{title}</p>
      </div>
    </div>
  );
}

export default function ThreeCanvasBoundary({
  children,
  fallbackTitle,
  fallbackSubtitle,
  fallbackImage,
  className = '',
}) {
  const [supported] = useState(() => detectWebGLSupport());

  const fallback = (
    <DefaultFallback
      title={fallbackTitle}
      subtitle={fallbackSubtitle}
      imageSrc={fallbackImage}
    />
  );

  if (!supported) {
    return <div className={className}>{fallback}</div>;
  }

  return (
    <div className={className}>
      <CanvasErrorBoundary fallback={fallback}>
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#08080A]/60">
              <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C8A253]/20 border-t-[#D4AF37]" />
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8A253]/80">
                  Loading 3D Studio
                </span>
              </div>
            </div>
          }
        >
          {children}
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
