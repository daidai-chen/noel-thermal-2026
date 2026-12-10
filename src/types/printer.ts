export type HardwareThemeId = 'vintage-red';

export type PrinterStage = 'idle' | 'printing' | 'printed' | 'torn';

export interface ReceiptPayload {
  to: string;
  from: string;
  msg: string;
  theme: HardwareThemeId;
}

export interface FortuneItem {
  code: string;
  label: string;
  text: string;
}

export interface ReceiptInstance {
  id: string;
  payload: ReceiptPayload;
  serial: string;
  dateStr: string;
  timeStr: string;
  timestampMs: number;
  fortune: FortuneItem;
}

export interface ThemeMeta {
  id: HardwareThemeId;
  name: string;
  enName: string;
  posterBgTop: string;
  posterBgBottom: string;
  posterAccent: string;
}
