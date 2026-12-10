import React from 'react';

interface TopControlsProps {
  muted: boolean;
  onToggleMute: () => void;
}

export const TopControls: React.FC<TopControlsProps> = ({
  muted,
  onToggleMute,
}) => {
  return (
    <header className="top-controls" aria-label="音频控制">
      <button
        type="button"
        className={`audio-toggle ${muted ? 'is-muted' : 'is-live'}`}
        onClick={onToggleMute}
        aria-label={muted ? '开启背景音乐与机械音效' : '静音'}
        title={muted ? '点击开启声音' : '点击静音'}
      >
        {muted && <span className="audio-toggle__ring" aria-hidden="true" />}
        {muted ? (
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        ) : (
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
        <span className="audio-toggle__led" aria-hidden="true" />
      </button>
    </header>
  );
};
