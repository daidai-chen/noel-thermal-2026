import React, { useRef, useState } from 'react';
import type { PrinterStage } from '../types/printer';
import { soundEngine } from '../utils/soundEngine';
import { PrinterGarlandBack, PrinterGarlandFront } from './PrinterDecorations';

interface ThermalPrinterProps {
  stage: PrinterStage;
  hasIncomingShare: boolean;
  onTriggerPrint: () => void;
  children?: React.ReactNode;
}

export const ThermalPrinter: React.FC<ThermalPrinterProps> = ({
  stage,
  hasIncomingShare,
  onTriggerPrint,
  children,
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const triggeredByHoldRef = useRef(false);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const canPressToPrint = stage === 'idle' || stage === 'torn';

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    soundEngine.unlockFromGesture();
    setIsPressed(true);
    triggeredByHoldRef.current = false;
    soundEngine.playButtonClick(false);

    if (canPressToPrint) {
      clearHoldTimer();
      // Supports press-and-hold (~220ms) as well as quick tap
      holdTimerRef.current = window.setTimeout(() => {
        triggeredByHoldRef.current = true;
        onTriggerPrint();
      }, 220);
    }
  };

  const handlePointerUp = () => {
    if (!isPressed) return;
    setIsPressed(false);
    clearHoldTimer();
    soundEngine.playButtonClick(true);

    if (canPressToPrint && !triggeredByHoldRef.current) {
      onTriggerPrint();
    }
  };

  const handlePointerLeaveOrCancel = () => {
    if (!isPressed) return;
    setIsPressed(false);
    clearHoldTimer();
  };

  const ledMode = (() => {
    if (stage === 'printing') return 'is-printing';
    if (stage === 'printed') return 'is-ready-tear';
    if (stage === 'torn') return 'is-done';
    if (hasIncomingShare) return 'is-incoming';
    return 'is-standby';
  })();

  const statusText = (() => {
    if (stage === 'printing') return 'THERMAL FEEDING...';
    if (stage === 'printed') return 'READY TO TEAR';
    if (stage === 'torn') return 'PRINT COMPLETE';
    if (hasIncomingShare) return '收到一份待打印的圣诞小票';
    return 'STANDBY // 58MM';
  })();

  return (
    <section
      className="printer-unit theme-vintage-red"
      aria-label="NOEL-26 圣诞热敏小票机"
    >
      <div className="printer-head-wrap">
        <PrinterGarlandBack />

        <div className="printer-chassis">
        {/* Matte micro-noise hardware texture */}
        <div className="printer-noise" aria-hidden="true" />
        {/* Top metallic chamfer highlight */}
        <div className="printer-chamfer" aria-hidden="true" />

        {/* Upper faceplate: Brand Nameplate + Braun dot speaker vent */}
        <div className="printer-header">
          <div className="printer-brand">
            <span className="printer-brand__model">NOEL-26</span>
            <span className="printer-brand__sub">THERMAL PRINTER</span>
          </div>

          <div className="printer-vent" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, idx) => (
              <span key={idx} className="printer-vent__dot" />
            ))}
          </div>
        </div>

        {/* Middle control deck: Status OLED / LED + Tactile red PRINT switch */}
        <div className="printer-deck">
          <div className="printer-status-panel">
            <div className="printer-led-bezel">
              <span className={`printer-led ${ledMode}`} aria-hidden="true" />
            </div>
            <div className="printer-readout">
              <span className="printer-readout__eyebrow">STATUS</span>
              <span
                className={`printer-readout__value ${
                  hasIncomingShare && stage === 'idle' ? 'is-gold' : ''
                }`}
              >
                {statusText}
              </span>
            </div>
          </div>

          <div className="printer-button-well">
            <button
              type="button"
              className={`printer-btn ${isPressed ? 'is-pressed' : ''} ${
                stage === 'printing' ? 'is-busy' : ''
              }`}
              disabled={stage === 'printing'}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerLeaveOrCancel}
              onPointerCancel={handlePointerLeaveOrCancel}
              aria-label="PRINT 按住出纸"
            >
              <span className="printer-btn__cap">
                <span className="printer-btn__main">PRINT</span>
                <span className="printer-btn__hint">
                  {stage === 'torn' ? '再打一张' : '按住出纸'}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Lower paper exit slot with deep recessed inner shadow & metallic tear lip */}
        <div className="printer-slot-bezel">
          <div className="printer-slot-labels" aria-hidden="true">
            <span>◀ CUTTER BAR ▶</span>
            <span>203 DPI</span>
          </div>
          <div className="printer-slot">
            <div className="printer-slot__depth" aria-hidden="true" />
            <div className="printer-slot__teeth" aria-hidden="true" />
          </div>
        </div>
        </div>

        <PrinterGarlandFront />
      </div>

      {/* Receipt paper emerges directly from beneath the slot */}
      <div className="printer-paper-bay">{children}</div>
    </section>
  );
};
