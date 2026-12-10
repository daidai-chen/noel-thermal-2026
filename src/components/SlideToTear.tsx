import React, { useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

interface SlideToTearProps {
  onProgressChange: (progress: number) => void;
  onTearComplete: () => void;
}

const TEAR_THRESHOLD = 0.75;
const TRACK_PADDING_PX = 4;
const THUMB_WIDTH_PX = 52;

export const SlideToTear: React.FC<SlideToTearProps> = ({
  onProgressChange,
  onTearComplete,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef<number | null>(null);
  const maxTravelRef = useRef<number>(200);
  const lastMilestoneRef = useRef<number>(0);
  const progressRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [thumbX, setThumbX] = useState(0);
  const [progress, setProgress] = useState(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    soundEngine.unlockFromGesture();

    const trackEl = trackRef.current;
    if (!trackEl) return;

    const rect = trackEl.getBoundingClientRect();
    maxTravelRef.current = Math.max(
      40,
      rect.width - TRACK_PADDING_PX * 2 - THUMB_WIDTH_PX
    );
    startXRef.current = e.clientX;
    lastMilestoneRef.current = 0;
    progressRef.current = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    soundEngine.playButtonClick(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    const dx = e.clientX - startXRef.current;
    const clampedX = Math.max(0, Math.min(maxTravelRef.current, dx));
    const ratio = clampedX / maxTravelRef.current;

    progressRef.current = ratio;
    setThumbX(clampedX);
    setProgress(ratio);
    onProgressChange(ratio);

    const milestone = Math.floor(ratio * 4); // ticks at 25%, 50%, 75%
    if (milestone > lastMilestoneRef.current && milestone <= 3) {
      lastMilestoneRef.current = milestone;
      soundEngine.playPullTick();
      if ('vibrate' in navigator) {
        try {
          navigator.vibrate(6);
        } catch {
          // Ignore unsupported vibration
        }
      }
    }
  };

  const finishDrag = (shouldCheckThreshold: boolean) => {
    if (!isDragging) return;
    setIsDragging(false);
    startXRef.current = null;

    if (shouldCheckThreshold && progressRef.current >= TEAR_THRESHOLD) {
      progressRef.current = 1;
      setThumbX(maxTravelRef.current);
      setProgress(1);
      onProgressChange(0);
      onTearComplete();
    } else {
      // Smooth spring rebound back to origin
      progressRef.current = 0;
      setThumbX(0);
      setProgress(0);
      onProgressChange(0);
    }
  };

  const isArmed = progress >= TEAR_THRESHOLD;

  return (
    <div
      ref={trackRef}
      className={`slide-tear ${isDragging ? 'is-dragging' : ''} ${
        isArmed ? 'is-armed' : ''
      }`}
      role="slider"
      aria-label="向右滑动撕下小票"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          soundEngine.unlockFromGesture();
          onProgressChange(0);
          onTearComplete();
        }
      }}
    >
      {/* Warm tear-progress fill inside recessed groove */}
      <div
        className="slide-tear__fill"
        style={{
          width: `${thumbX + THUMB_WIDTH_PX * 0.65}px`,
          opacity: progress > 0.02 ? 1 : 0,
        }}
        aria-hidden="true"
      />

      {/* Shimmering sliding prompt text */}
      <span
        className={`slide-tear__label ${isArmed ? 'is-armed' : ''}`}
        style={{
          opacity: isArmed ? 1 : Math.max(0.12, 1 - progress * 1.25),
        }}
      >
        {isArmed ? '松手撕下小票' : '滑动撕下小票 >>>'}
      </span>

      {/* Physical tactile slider handle */}
      <div
        className={`slide-tear__thumb ${isDragging ? 'is-dragging' : ''}`}
        style={{
          transform: `translate3d(${thumbX}px, 0, 0)`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => finishDrag(true)}
        onPointerCancel={() => finishDrag(false)}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <line x1="20" y1="4" x2="8.12" y2="15.88" />
          <line x1="14.47" y1="14.48" x2="20" y2="20" />
          <line x1="8.12" y1="8.12" x2="12" y2="12" />
        </svg>
      </div>
    </div>
  );
};
