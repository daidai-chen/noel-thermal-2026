import React, { useMemo, useRef, useState } from 'react';
import {
  PIXEL_TREE_COLS,
  PIXEL_TREE_HEIGHT,
  PIXEL_TREE_ROWS,
} from '../data/pixelTree';
import type { PrinterStage, ReceiptInstance } from '../types/printer';
import { generateTimestampBarcode } from '../utils/barcode';
import { soundEngine } from '../utils/soundEngine';

interface ReceiptPaperProps {
  stage: PrinterStage;
  printProgress: number; // 0 -> 1 in 7 discrete stepper beats
  sliderTearProgress: number; // 0 -> 1 from bottom physical SlideToTear control
  receipt: ReceiptInstance;
  hasIncomingShare: boolean;
  onTriggerPrint: () => void;
  onTearOff: () => void;
}

const PULL_TRIGGER_PX = 30;
const PULL_MAX_PX = 48;
const TEAR_TRIGGER_PX = 56;

export const ReceiptPaper: React.FC<ReceiptPaperProps> = ({
  stage,
  printProgress,
  sliderTearProgress,
  receipt,
  hasIncomingShare,
  onTriggerPrint,
  onTearOff,
}) => {
  // Standby pull-down state
  const [pullOffset, setPullOffset] = useState(0);
  const pullStartYRef = useRef<number | null>(null);
  const lastTickStepRef = useRef(0);
  const pullTriggeredRef = useRef(false);

  // Horizontal swipe-to-tear state
  const [tearProgress, setTearProgress] = useState(0); // 0 -> 1
  const [tearDirection, setTearDirection] = useState<1 | -1>(1);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const tearDoneRef = useRef(false);

  const barcode = useMemo(
    () => generateTimestampBarcode(receipt.timestampMs, receipt.serial),
    [receipt.timestampMs, receipt.serial]
  );

  // --- Idle Stub Pull-to-Print Handlers ---
  const handleStubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'idle') return;
    soundEngine.unlockFromGesture();
    pullStartYRef.current = e.clientY;
    lastTickStepRef.current = 0;
    pullTriggeredRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      stage !== 'idle' ||
      pullStartYRef.current === null ||
      pullTriggeredRef.current
    ) {
      return;
    }
    const dy = Math.max(0, e.clientY - pullStartYRef.current);
    // Rubberized drag curve
    const damped = Math.min(PULL_MAX_PX, dy * 0.68);
    setPullOffset(damped);

    const tickBucket = Math.floor(damped / 12);
    if (tickBucket > lastTickStepRef.current) {
      lastTickStepRef.current = tickBucket;
      soundEngine.playPullTick();
    }

    if (damped >= PULL_TRIGGER_PX) {
      pullTriggeredRef.current = true;
      pullStartYRef.current = null;
      setPullOffset(0);
      onTriggerPrint();
    }
  };

  const handleStubPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pullStartYRef.current === null) return;
    const moved = Math.abs(e.clientY - pullStartYRef.current);
    pullStartYRef.current = null;
    setPullOffset(0);

    // Gentle tap on the stub also prints for effortless one-handed use
    if (stage === 'idle' && !pullTriggeredRef.current && moved < 8) {
      soundEngine.playButtonClick(false);
      onTriggerPrint();
    }
  };

  // --- Printed Receipt Horizontal Swipe-to-Tear Handlers ---
  const handleTearPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'printed') return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    tearDoneRef.current = false;
    setTearProgress(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTearPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      stage !== 'printed' ||
      !swipeStartRef.current ||
      tearDoneRef.current
    ) {
      return;
    }
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    // Only engage horizontal tear when clearly sliding sideways
    if (absX > 8 && absX > absY * 1.15) {
      setTearDirection(dx >= 0 ? 1 : -1);
      const ratio = Math.min(1, absX / TEAR_TRIGGER_PX);
      setTearProgress(ratio);

      if (absX >= TEAR_TRIGGER_PX) {
        tearDoneRef.current = true;
        swipeStartRef.current = null;
        setTearProgress(0);
        onTearOff();
      }
    }
  };

  const handleTearPointerEnd = () => {
    swipeStartRef.current = null;
    if (!tearDoneRef.current) {
      setTearProgress(0);
    }
  };

  // --- Render Standby Stub ---
  if (stage === 'idle') {
    return (
      <div className="paper-viewport is-idle">
        <div
          className="receipt-stub"
          style={{
            transform: `translate3d(0, ${pullOffset}px, 0)`,
          }}
          onPointerDown={handleStubPointerDown}
          onPointerMove={handleStubPointerMove}
          onPointerUp={handleStubPointerEnd}
          onPointerCancel={handleStubPointerEnd}
          role="button"
          tabIndex={0}
          aria-label="向下拖拽纸头或点击开始打印"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onTriggerPrint();
            }
          }}
        >
          <div className="receipt-stub__grain" aria-hidden="true" />
          <div className="receipt-stub__lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="receipt-stub__label">PULL OR PRESS TO PRINT</p>
          <p className="receipt-stub__sub">
            {hasIncomingShare
              ? '↓ 向下拉出对方寄来的圣诞小票 ↓'
              : '↓ 向下拉出纸头 或 按红色打印键 ↓'}
          </p>
        </div>
      </div>
    );
  }

  // Compute paper extrusion transform during printing (stepped from -92% -> 0%)
  // and spring 16px downward drop when torn!
  const combinedTearProgress = Math.max(tearProgress, sliderTearProgress);
  const effectiveDirection = sliderTearProgress > tearProgress ? 1 : tearDirection;

  const extrudePercent =
    stage === 'printing' ? -Math.max(0, (1 - printProgress) * 94) : 0;

  const tiltDeg =
    stage === 'printed' ? combinedTearProgress * 1.8 * effectiveDirection : 0;
  const shiftY = stage === 'torn' ? 16 : combinedTearProgress * 5;

  const paperStyle: React.CSSProperties =
    stage === 'printing'
      ? {
          transform: `translate3d(0, ${extrudePercent}%, 0)`,
        }
      : {
          transform: `translate3d(0, ${shiftY}px, 0) rotate(${tiltDeg}deg)`,
        };

  return (
    <div
      className={`paper-viewport is-${stage}`}
      onPointerDown={handleTearPointerDown}
      onPointerMove={handleTearPointerMove}
      onPointerUp={handleTearPointerEnd}
      onPointerCancel={handleTearPointerEnd}
    >
      {/* Top cutter remnant stays inside slot; becomes visible in the 16px gap once torn */}
      <div
        className={`receipt-top-remnant ${stage === 'torn' ? 'is-visible' : ''}`}
        aria-hidden="true"
      />

      <article
        className={`receipt-sheet is-${stage}`}
        style={paperStyle}
        aria-label="圣诞热敏小票"
      >
        <div className="receipt-sheet__side-shadow" aria-hidden="true" />

        {/* Top cut-progress hairline only appears while actively swiping/sliding; header stays clean */}
        {stage === 'printed' && combinedTearProgress > 0 && (
          <div className="tear-zone tear-zone--top" aria-hidden="true">
            <div className="tear-zone__dashes">
              <span
                className={`tear-zone__cut-progress ${
                  effectiveDirection < 0 ? 'is-rtl' : ''
                }`}
                style={{ transform: `scaleX(${combinedTearProgress})` }}
              />
            </div>
          </div>
        )}

        <div className="receipt-body">
          {/* 1. Timestamp & serial header */}
          <header
            className={`receipt-section ${
              printProgress >= 0.14 || stage !== 'printing' ? 'is-inked' : ''
            }`}
          >
            <div className="receipt-meta-top">
              <span>NOEL THERMAL // 26</span>
              <span>{receipt.timeStr}</span>
            </div>
            <div className="receipt-serial">
              {receipt.dateStr} // NO.{receipt.serial}
            </div>
          </header>

          <hr className="receipt-divider" />

          {/* 2. 1-bit Pixel Art Christmas Tree SVG */}
          <div
            className={`receipt-tree-wrap receipt-section ${
              printProgress >= 0.32 || stage !== 'printing' ? 'is-inked' : ''
            }`}
          >
            <svg
              className="pixel-tree-svg"
              viewBox={`0 0 ${PIXEL_TREE_COLS} ${PIXEL_TREE_HEIGHT}`}
              shapeRendering="crispEdges"
              role="img"
              aria-label="1-bit 像素圣诞树"
            >
              {PIXEL_TREE_ROWS.map((row, y) =>
                Array.from(row).map((cell, x) =>
                  cell === '#' ? (
                    <rect
                      key={`${x}-${y}`}
                      x={x}
                      y={y}
                      width="1"
                      height="1"
                      fill="#222326"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <hr className="receipt-divider" />

          {/* 3. TO / Blessing / FROM */}
          <div
            className={`receipt-letter receipt-section ${
              printProgress >= 0.56 || stage !== 'printing' ? 'is-inked' : ''
            }`}
          >
            <div className="receipt-to">
              <span className="receipt-key">Dear</span>
              <span className="receipt-val">
                {receipt.payload.to || '远方的你'}
              </span>
            </div>

            <p className="receipt-message">{receipt.payload.msg}</p>

            <div className="receipt-from">
              <span className="receipt-from__dash" aria-hidden="true" />
              <span className="receipt-from__prefix">Yours,</span>
              <span className="receipt-from__name">
                {receipt.payload.from || '冬日来信'}
              </span>
            </div>
          </div>

          {/* 4. Random Winter Mood Prescription / Lucky Fortune */}
          <div
            className={`receipt-fortune receipt-section ${
              printProgress >= 0.78 || stage !== 'printing' ? 'is-inked' : ''
            }`}
          >
            <div className="receipt-fortune__head">
              <span>WINTER RX // {receipt.fortune.code}</span>
              <span>{receipt.fortune.label}</span>
            </div>
            <p className="receipt-fortune__text">{receipt.fortune.text}</p>
          </div>

          {/* 5. Timestamp-derived Decorative Barcode & Bottom Tear Line */}
          <footer
            className={`receipt-footer receipt-section ${
              printProgress >= 0.92 || stage !== 'printing' ? 'is-inked' : ''
            }`}
          >
            <svg
              className="receipt-barcode-svg"
              viewBox={`0 0 ${barcode.totalUnits} 32`}
              preserveAspectRatio="none"
              shapeRendering="crispEdges"
              aria-label={`条形码 ${barcode.label}`}
            >
              {barcode.bars.map((bar, idx) => (
                <rect
                  key={idx}
                  x={bar.x}
                  y={0}
                  width={bar.width}
                  height={32}
                  fill="#222326"
                />
              ))}
            </svg>
            <div className="receipt-barcode-digits">{barcode.label}</div>

            <div
              className={`receipt-bottom-tear ${
                stage === 'printed' ? 'is-active' : ''
              } ${combinedTearProgress > 0 ? 'is-tearing' : ''}`}
              aria-label={
                stage === 'printed' ? '沿虚线横向滑动撕下' : undefined
              }
            >
              <div className="receipt-bottom-tear__track" aria-hidden="true">
                <span
                  className={`receipt-bottom-tear__progress ${
                    effectiveDirection < 0 ? 'is-rtl' : ''
                  }`}
                  style={{ transform: `scaleX(${combinedTearProgress})` }}
                />
              </div>
              <span className="receipt-bottom-tear__text">
                {stage === 'printed'
                  ? combinedTearProgress >= 0.75
                    ? '✂ 松手完成撕票'
                    : '✂ 沿虚线滑动撕下 →'
                  : 'MERRY CHRISTMAS · KEEP WARM'}
              </span>
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
};
