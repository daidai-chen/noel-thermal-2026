export interface BarcodeBar {
  x: number;
  width: number;
}

export interface BarcodeData {
  bars: BarcodeBar[];
  totalUnits: number;
  label: string;
}

/**
 * Code-128-inspired deterministic 6-element patterns (bar, space, bar, space, bar, space)
 * summing to 11 modules each, mapped to digits 0-9.
 */
const DIGIT_PATTERNS: readonly number[][] = [
  [2, 1, 2, 2, 2, 2], // 0
  [2, 2, 2, 1, 2, 2], // 1
  [2, 2, 2, 2, 2, 1], // 2
  [1, 2, 1, 2, 2, 3], // 3
  [1, 2, 1, 3, 2, 2], // 4
  [1, 3, 1, 2, 2, 2], // 5
  [1, 2, 2, 2, 1, 3], // 6
  [1, 2, 2, 3, 1, 2], // 7
  [1, 3, 2, 2, 1, 2], // 8
  [2, 2, 1, 2, 1, 3], // 9
];

const START_GUARD = [2, 1, 1, 2, 1, 4];
const STOP_GUARD = [2, 3, 3, 1, 1, 1, 2];

/**
 * Generates a crisp decorative thermal barcode deterministically from timestamp + serial.
 */
export function generateTimestampBarcode(
  timestampMs: number,
  serial: string
): BarcodeData {
  const digitsOnly = `${timestampMs}${serial.replace(/\D/g, '')}`
    .replace(/\D/g, '')
    .slice(-14)
    .padStart(14, '0');

  const bars: BarcodeBar[] = [];
  let cursor = 0;

  const appendSequence = (seq: readonly number[]) => {
    for (let i = 0; i < seq.length; i += 1) {
      const width = seq[i];
      if (i % 2 === 0) {
        bars.push({ x: cursor, width });
      }
      cursor += width;
    }
  };

  appendSequence(START_GUARD);

  for (let i = 0; i < digitsOnly.length; i += 1) {
    const digit = Number(digitsOnly[i]) % 10;
    appendSequence(DIGIT_PATTERNS[digit]);
  }

  // Check digit derived from timestamp sum
  let checksum = 0;
  for (let i = 0; i < digitsOnly.length; i += 1) {
    checksum += Number(digitsOnly[i]) * (i + 1);
  }
  appendSequence(DIGIT_PATTERNS[checksum % 10]);
  appendSequence(STOP_GUARD);

  const formattedLabel = `${digitsOnly.slice(0, 4)} ${digitsOnly.slice(4, 8)} ${digitsOnly.slice(8, 12)} ${digitsOnly.slice(12)}`;

  return {
    bars,
    totalUnits: cursor,
    label: formattedLabel,
  };
}
