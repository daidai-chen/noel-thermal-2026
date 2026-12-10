import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActionDock } from './components/ActionDock';
import { BottomSnowfield } from './components/BottomSnowfield';
import { CustomizeSheet } from './components/CustomizeSheet';
import { PosterModal } from './components/PosterModal';
import { ReceiptPaper } from './components/ReceiptPaper';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { ThermalPrinter } from './components/ThermalPrinter';
import { Toast, type ToastMessage } from './components/Toast';
import { TopControls } from './components/TopControls';
import { pickRandomFortune } from './data/fortunes';
import type {
  PrinterStage,
  ReceiptInstance,
  ReceiptPayload,
} from './types/printer';
import { renderReceiptPosterPng } from './utils/posterCanvas';
import { soundEngine } from './utils/soundEngine';
import {
  copyTextToClipboard,
  readInitialReceiptFromUrl,
  syncUrlWithPayload,
} from './utils/urlCodec';

const STEP_SCHEDULE_MS = [0, 250, 510, 770, 1030, 1300, 1560] as const;
const STEP_PROGRESS_VALUES = [0.14, 0.29, 0.45, 0.61, 0.77, 0.91, 1] as const;
const PRINT_FINISH_MS = 1820;

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

function createReceiptInstance(
  payload: ReceiptPayload,
  prevFortuneCode?: string
): ReceiptInstance {
  const now = new Date();
  const timestampMs = now.getTime();
  const dateStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(
    now.getDate()
  )}`;
  const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(
    now.getSeconds()
  )}`;
  const serialNum = String(Math.floor(1000 + Math.random() * 9000));
  const fortune = pickRandomFortune(prevFortuneCode);

  return {
    id: `${timestampMs}-${serialNum}`,
    payload: { ...payload },
    serial: serialNum,
    dateStr,
    timeStr,
    timestampMs,
    fortune,
  };
}

export const App: React.FC = () => {
  const initialStateRef = useRef<{
    payload: ReceiptPayload;
    isShared: boolean;
  } | null>(null);

  if (initialStateRef.current === null) {
    initialStateRef.current = readInitialReceiptFromUrl();
  }

  const [payload, setPayload] = useState<ReceiptPayload>(
    initialStateRef.current.payload
  );
  const [hasIncomingShare, setHasIncomingShare] = useState<boolean>(
    initialStateRef.current.isShared
  );
  const [stage, setStage] = useState<PrinterStage>('idle');
  const [printProgress, setPrintProgress] = useState<number>(0);
  const [sliderTearProgress, setSliderTearProgress] = useState<number>(0);
  const [receipt, setReceipt] = useState<ReceiptInstance>(() =>
    createReceiptInstance(initialStateRef.current!.payload)
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState<boolean>(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const printTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const clearPrintTimers = useCallback(() => {
    printTimersRef.current.forEach((id) => window.clearTimeout(id));
    printTimersRef.current = [];
  }, []);

  const showToast = useCallback(
    (
      text: string,
      options?: {
        tone?: 'default' | 'gold';
        fallbackUrl?: string;
        duration?: number;
      }
    ) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      setToast({
        id: Date.now(),
        text,
        tone: options?.tone ?? 'default',
        fallbackUrl: options?.fallbackUrl,
      });

      if (!options?.fallbackUrl) {
        toastTimerRef.current = window.setTimeout(() => {
          setToast(null);
          toastTimerRef.current = null;
        }, options?.duration ?? 2800);
      }
    },
    []
  );

  // Welcome notice + immediate autoplay attempt & first-gesture unlock for iPhone / WeChat
  useEffect(() => {
    soundEngine.tryAutoStart();

    const handleGestureUnlock = (e: Event) => {
      // If the user explicitly tapped the mute button itself, let handleToggleMute govern state
      const target = e.target as HTMLElement | null;
      if (target?.closest('.audio-toggle')) return;
      soundEngine.unlockFromGesture();
    };

    window.addEventListener('touchstart', handleGestureUnlock, {
      passive: true,
    });
    window.addEventListener('pointerdown', handleGestureUnlock, {
      passive: true,
    });

    if (initialStateRef.current?.isShared) {
      showToast('收到一份待打印的圣诞小票，下拉纸头或按 PRINT', {
        tone: 'gold',
        duration: 3600,
      });
    }

    return () => {
      window.removeEventListener('touchstart', handleGestureUnlock);
      window.removeEventListener('pointerdown', handleGestureUnlock);
      clearPrintTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearPrintTimers, showToast]);

  const startPrinting = useCallback(
    (nextPayload?: ReceiptPayload) => {
      soundEngine.unlockFromGesture();
      clearPrintTimers();
      const activePayload = nextPayload ?? payload;
      const freshReceipt = createReceiptInstance(
        activePayload,
        receipt.fortune.code
      );

      setReceipt(freshReceipt);
      setStage('printing');
      setPrintProgress(0);
      setSliderTearProgress(0);

      STEP_SCHEDULE_MS.forEach((delay, idx) => {
        const id = window.setTimeout(() => {
          setPrintProgress(STEP_PROGRESS_VALUES[idx]);
          soundEngine.playStepperStep(idx);
          if ('vibrate' in navigator) {
            try {
              navigator.vibrate(8);
            } catch {
              // Ignore vibration errors
            }
          }
        }, delay);
        printTimersRef.current.push(id);
      });

      const finishId = window.setTimeout(() => {
        setPrintProgress(1);
        setStage('printed');
        setHasIncomingShare(false);
      }, PRINT_FINISH_MS);
      printTimersRef.current.push(finishId);
    },
    [clearPrintTimers, payload, receipt.fortune.code]
  );

  const handleTearOff = useCallback(() => {
    if (stage !== 'printed') return;
    soundEngine.unlockFromGesture();
    soundEngine.playPaperTear();
    setSliderTearProgress(0);
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate([12, 22, 10]);
      } catch {
        // Ignore vibration errors
      }
    }
    setStage('torn');
  }, [stage]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    // Synchronous call inside click handler unlocks iOS / WeChat Web Audio + BGM without toast noise
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playButtonClick(false);
    }
  }, [muted]);

  const handleSavePoster = useCallback(() => {
    if (isExporting) return;
    soundEngine.unlockFromGesture();
    setIsExporting(true);
    soundEngine.playButtonClick(false);

    window.requestAnimationFrame(() => {
      try {
        const dataUrl = renderReceiptPosterPng(receipt);
        setPosterUrl(dataUrl);
      } catch {
        showToast('海报生成失败，请重试');
      } finally {
        setIsExporting(false);
      }
    });
  }, [isExporting, receipt, showToast]);

  const handleDownloadPoster = useCallback(() => {
    if (!posterUrl) return;
    try {
      const link = document.createElement('a');
      link.href = posterUrl;
      link.download = `NOEL-26-NO.${receipt.serial}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('已开始下载 PNG（iPhone / 微信可长按图片保存）', {
        duration: 2800,
      });
    } catch {
      showToast('请长按上方海报保存到相册');
    }
  }, [posterUrl, receipt.serial, showToast]);

  const handleCustomizeSubmit = useCallback(
    async (nextPayload: ReceiptPayload) => {
      soundEngine.unlockFromGesture();
      soundEngine.playButtonClick(false);
      setIsCustomizeOpen(false);
      setPayload(nextPayload);
      setHasIncomingShare(false);

      const shareUrl = syncUrlWithPayload(nextPayload);
      const copied = await copyTextToClipboard(shareUrl);

      if (copied) {
        showToast('专属链接已复制，正在装入小票机预览', {
          tone: 'gold',
          duration: 3000,
        });
      } else {
        showToast('已装入新小票，请复制下方专属链接转发', {
          tone: 'gold',
          fallbackUrl: shareUrl,
        });
      }

      window.setTimeout(() => {
        startPrinting(nextPayload);
      }, 160);
    },
    [showToast, startPrinting]
  );

  const handleReprint = useCallback(() => {
    soundEngine.unlockFromGesture();
    soundEngine.playButtonClick(false);
    startPrinting();
  }, [startPrinting]);

  return (
    <main className="workbench theme-bg-vintage-red">
      <div className="workbench-glow" aria-hidden="true" />
      <div className="workbench-grid" aria-hidden="true" />
      <SnowfallCanvas />
      <div className="workbench-vignette" aria-hidden="true" />
      <BottomSnowfield />

      <TopControls muted={muted} onToggleMute={handleToggleMute} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      <div className="stage-center">
        <ThermalPrinter
          stage={stage}
          hasIncomingShare={hasIncomingShare}
          onTriggerPrint={() => startPrinting()}
        >
          <ReceiptPaper
            stage={stage}
            printProgress={printProgress}
            sliderTearProgress={sliderTearProgress}
            receipt={receipt}
            hasIncomingShare={hasIncomingShare}
            onTriggerPrint={() => startPrinting()}
            onTearOff={handleTearOff}
          />
        </ThermalPrinter>
      </div>

      <ActionDock
        stage={stage}
        isExporting={isExporting}
        onSavePoster={handleSavePoster}
        onOpenCustomize={() => {
          soundEngine.unlockFromGesture();
          soundEngine.playButtonClick(false);
          setIsCustomizeOpen(true);
        }}
        onReprint={handleReprint}
        onTearProgressChange={setSliderTearProgress}
        onTearComplete={handleTearOff}
      />

      <CustomizeSheet
        isOpen={isCustomizeOpen}
        initialPayload={payload}
        onClose={() => setIsCustomizeOpen(false)}
        onSubmit={handleCustomizeSubmit}
      />

      <PosterModal
        posterUrl={posterUrl}
        serial={receipt.serial}
        onClose={() => setPosterUrl(null)}
        onDownload={handleDownloadPoster}
      />
    </main>
  );
};

export default App;
