import React, { useEffect, useState } from 'react';
import { PRESET_BLESSINGS } from '../data/fortunes';
import { DEFAULT_THEME_ID } from '../data/themes';
import type { ReceiptPayload } from '../types/printer';

interface CustomizeSheetProps {
  isOpen: boolean;
  initialPayload: ReceiptPayload;
  onClose: () => void;
  onSubmit: (payload: ReceiptPayload) => void;
}

const MAX_MSG_LEN = 60;

export const CustomizeSheet: React.FC<CustomizeSheetProps> = ({
  isOpen,
  initialPayload,
  onClose,
  onSubmit,
}) => {
  const [to, setTo] = useState(initialPayload.to);
  const [from, setFrom] = useState(initialPayload.from);
  const [msg, setMsg] = useState(initialPayload.msg);
  const [presetIdx, setPresetIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setTo(
        initialPayload.to === 'DEAR FRIEND' || initialPayload.to === '远方的你'
          ? ''
          : initialPayload.to
      );
      setFrom(
        initialPayload.from === 'NOEL STUDIO' ||
          initialPayload.from === '冬日来信'
          ? ''
          : initialPayload.from
      );
      setMsg(initialPayload.msg);
    }
  }, [isOpen, initialPayload]);

  if (!isOpen) return null;

  const trimmedMsg = msg.trim();
  const canSubmit = trimmedMsg.length > 0 && trimmedMsg.length <= MAX_MSG_LEN;

  const handleCyclePreset = () => {
    const nextIdx = (presetIdx + 1) % PRESET_BLESSINGS.length;
    setPresetIdx(nextIdx);
    setMsg(PRESET_BLESSINGS[nextIdx]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      to: to.trim().slice(0, 20),
      from: from.trim().slice(0, 20) || 'A FRIEND',
      msg: trimmedMsg.slice(0, MAX_MSG_LEN),
      theme: DEFAULT_THEME_ID,
    });
  };

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-sheet-title"
      onClick={onClose}
    >
      <div className="customize-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />

        <div className="sheet-header">
          <div>
            <p className="sheet-eyebrow">NOEL-26 // RELAY COMPOSER</p>
            <h2 id="customize-sheet-title" className="sheet-title">
              定制下一张圣诞小票
            </h2>
          </div>
          <button
            type="button"
            className="sheet-close"
            onClick={onClose}
            aria-label="关闭定制面板"
          >
            ✕
          </button>
        </div>

        <form className="sheet-form" onSubmit={handleFormSubmit}>
          <div className="sheet-row-two">
            <label className="field">
              <span className="field__label">给谁（选填）</span>
              <input
                type="text"
                className="field__input"
                maxLength={20}
                placeholder="例如：林屿"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="field__label">你的署名</span>
              <input
                type="text"
                className="field__input"
                maxLength={20}
                placeholder="你的名字"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
          </div>

          <div className="field">
            <div className="field__label-row">
              <label htmlFor="noel-msg-input" className="field__label">
                圣诞祝福（限 {MAX_MSG_LEN} 字）
              </label>
              <div className="field__tools">
                <button
                  type="button"
                  className="field__inspire-btn"
                  onClick={handleCyclePreset}
                >
                  随机灵感
                </button>
                <span
                  className={`field__counter ${
                    msg.length > MAX_MSG_LEN ? 'is-over' : ''
                  }`}
                >
                  {msg.length}/{MAX_MSG_LEN}
                </span>
              </div>
            </div>
            <textarea
              id="noel-msg-input"
              className="field__textarea"
              rows={3}
              maxLength={MAX_MSG_LEN}
              placeholder="写下一句克制而温暖的冬日祝福..."
              value={msg}
              onChange={(e) => setMsg(e.target.value.slice(0, MAX_MSG_LEN))}
            />
          </div>

          <button type="submit" className="sheet-submit" disabled={!canSubmit}>
            生成专属链接并预览
          </button>
        </form>
      </div>
    </div>
  );
};
