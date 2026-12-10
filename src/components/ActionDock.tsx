import React from 'react';
import type { PrinterStage } from '../types/printer';
import { SlideToTear } from './SlideToTear';

interface ActionDockProps {
  stage: PrinterStage;
  isExporting: boolean;
  onSavePoster: () => void;
  onOpenCustomize: () => void;
  onReprint: () => void;
  onTearProgressChange: (progress: number) => void;
  onTearComplete: () => void;
}

export const ActionDock: React.FC<ActionDockProps> = ({
  stage,
  isExporting,
  onSavePoster,
  onOpenCustomize,
  onReprint,
  onTearProgressChange,
  onTearComplete,
}) => {
  if (stage === 'torn') {
    return (
      <nav className="action-dock is-torn" aria-label="小票操作栏">
        <button
          type="button"
          className="dock-btn dock-btn--primary"
          onClick={onSavePoster}
          disabled={isExporting}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>{isExporting ? '保存中...' : '保存'}</span>
        </button>

        <button
          type="button"
          className="dock-btn dock-btn--secondary"
          onClick={onOpenCustomize}
        >
          <span>定制并打印下一张</span>
        </button>

        <button
          type="button"
          className="dock-btn dock-btn--icon"
          onClick={onReprint}
          aria-label="再打一张抽取新签文"
          title="再打一张"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
        </button>
      </nav>
    );
  }

  return (
    <nav className="action-dock is-minimal" aria-label="快捷操作">
      {stage === 'printed' ? (
        <SlideToTear
          onProgressChange={onTearProgressChange}
          onTearComplete={onTearComplete}
        />
      ) : (
        <button
          type="button"
          className="dock-pill"
          onClick={onOpenCustomize}
          disabled={stage === 'printing'}
        >
          <span className="dock-pill__dot" aria-hidden="true" />
          <span>定制并打印下一张</span>
        </button>
      )}
    </nav>
  );
};
