import React from 'react';

interface PosterModalProps {
  posterUrl: string | null;
  serial: string;
  onClose: () => void;
  onDownload: () => void;
}

export const PosterModal: React.FC<PosterModalProps> = ({
  posterUrl,
  serial,
  onClose,
  onDownload,
}) => {
  if (!posterUrl) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="圣诞小票高清海报预览"
      onClick={onClose}
    >
      <div className="poster-modal" onClick={(e) => e.stopPropagation()}>
        <div className="poster-modal__head">
          <span className="poster-modal__meta">NOEL-26 // NO.{serial}</span>
          <button
            type="button"
            className="sheet-close"
            onClick={onClose}
            aria-label="关闭预览"
          >
            ✕
          </button>
        </div>

        <div className="poster-modal__stage">
          <img
            src={posterUrl}
            alt="圣诞热敏小票高清海报"
            className="poster-modal__img"
          />
        </div>

        <p className="poster-modal__tip">
          手机端请<strong>长按上方海报</strong>保存至相册
        </p>

        <div className="poster-modal__actions">
          <button
            type="button"
            className="dock-btn dock-btn--primary"
            onClick={onDownload}
          >
            下载 PNG 原图
          </button>
          <button
            type="button"
            className="dock-btn dock-btn--secondary"
            onClick={onClose}
          >
            返回小票机
          </button>
        </div>
      </div>
    </div>
  );
};
