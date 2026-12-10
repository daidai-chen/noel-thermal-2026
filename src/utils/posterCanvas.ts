import { PIXEL_TREE_COLS, PIXEL_TREE_HEIGHT, PIXEL_TREE_ROWS } from '../data/pixelTree';
import { getThemeMeta } from '../data/themes';
import type { ReceiptInstance } from '../types/printer';
import { generateTimestampBarcode } from './barcode';

const MONO_FONT =
  '"JetBrains Mono", "SF Mono", "PingFang SC", Menlo, Consolas, monospace';
const SERIF_FONT =
  '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "New York", Georgia, serif';
const SIGNATURE_FONT =
  '"Kaiti SC", "STKaiti", "KaiTi", "Baskerville", "Palatino Linotype", "Songti SC", Georgia, serif';

/**
 * Wraps mixed Chinese + Latin text accurately using Canvas measureText.
 */
function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let current = '';

  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (ch === '\n') {
      lines.push(current);
      current = '';
      continue;
    }
    const candidate = current + ch;
    if (ctx.measureText(candidate).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch === ' ' ? '' : ch;
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) {
    lines.push(current);
  }
  return lines;
}

function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  color = 'rgba(34, 35, 38, 0.28)'
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the receipt paper polygon with serrated zigzag top & bottom edges.
 */
function traceSerratedPaperPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  toothWidth = 18,
  toothDepth = 10
): void {
  const teethCount = Math.floor(width / toothWidth);
  const actualToothW = width / teethCount;

  ctx.beginPath();
  // Top serrated edge (left -> right)
  ctx.moveTo(x, y + toothDepth);
  for (let i = 0; i < teethCount; i += 1) {
    const startX = x + i * actualToothW;
    ctx.lineTo(startX + actualToothW / 2, y);
    ctx.lineTo(startX + actualToothW, y + toothDepth);
  }
  // Right edge
  ctx.lineTo(x + width, y + height - toothDepth);
  // Bottom serrated edge (right -> left)
  for (let i = teethCount - 1; i >= 0; i -= 1) {
    const startX = x + i * actualToothW;
    ctx.lineTo(startX + actualToothW / 2, y + height);
    ctx.lineTo(startX, y + height - toothDepth);
  }
  ctx.closePath();
}

/**
 * Renders a high-resolution PNG poster of the current thermal receipt via native HTML5 Canvas.
 */
export function renderReceiptPosterPng(receipt: ReceiptInstance): string {
  const theme = getThemeMeta();
  const canvasWidth = 900;
  const paperWidth = 668;
  const paperX = (canvasWidth - paperWidth) / 2;
  const innerPadX = 56;
  const contentWidth = paperWidth - innerPadX * 2;

  // Measure dynamic text heights on a scratch context first
  const scratchCanvas = document.createElement('canvas');
  const sCtx = scratchCanvas.getContext('2d');
  if (!sCtx) {
    throw new Error('Canvas 2D context unavailable');
  }

  sCtx.font = `400 28px ${SERIF_FONT}`;
  const msgLines = wrapTextLines(sCtx, receipt.payload.msg, contentWidth);

  sCtx.font = `400 22px ${SERIF_FONT}`;
  const fortuneLines = wrapTextLines(
    sCtx,
    receipt.fortune.text,
    contentWidth - 40
  );

  // Compute exact paper height
  const topHeaderH = 112;
  const pixelScale = 7;
  const treeBlockH = PIXEL_TREE_HEIGHT * pixelScale + 54;
  const recipientH = 54;
  const msgBlockH = Math.max(msgLines.length, 1) * 46 + 32;
  const senderH = 64;
  const fortuneBoxH = 56 + fortuneLines.length * 34 + 28;
  const barcodeBlockH = 152;
  const paperBottomPad = 66;

  const paperHeight =
    topHeaderH +
    treeBlockH +
    recipientH +
    msgBlockH +
    senderH +
    fortuneBoxH +
    barcodeBlockH +
    paperBottomPad;

  const frameTop = 104;
  const frameBottom = 112;
  const canvasHeight = frameTop + paperHeight + frameBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // 1. Dark workbench backdrop with subtle radial ambient light
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  bgGrad.addColorStop(0, theme.posterBgTop);
  bgGrad.addColorStop(1, theme.posterBgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const glow = ctx.createRadialGradient(
    canvasWidth / 2,
    frameTop + 160,
    40,
    canvasWidth / 2,
    frameTop + 260,
    620
  );
  glow.addColorStop(0, 'rgba(255, 240, 220, 0.07)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Subtle Swiss border frame & corner markings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, canvasWidth - 72, canvasHeight - 72);

  // Header caption above receipt
  ctx.fillStyle = 'rgba(247, 245, 240, 0.56)';
  ctx.font = `600 18px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('NOEL-26 THERMAL PRINTER', 62, 74);

  // Small colored indicator dot
  ctx.fillStyle = theme.posterAccent;
  ctx.beginPath();
  ctx.arc(canvasWidth - 208, 67, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(247, 245, 240, 0.5)';
  ctx.textAlign = 'right';
  ctx.fillText(`EDITION // ${theme.enName}`, canvasWidth - 62, 74);

  // 2. Serrated thermal receipt paper with soft layered shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 24;
  traceSerratedPaperPath(ctx, paperX, frameTop, paperWidth, paperHeight);
  ctx.fillStyle = '#F7F5F0';
  ctx.fill();
  ctx.restore();

  // Clip inside paper for edge curvature shading & subtle warm paper grain
  ctx.save();
  traceSerratedPaperPath(ctx, paperX, frameTop, paperWidth, paperHeight);
  ctx.clip();

  // Left & right subtle paper roll shading
  const sideShade = ctx.createLinearGradient(paperX, 0, paperX + paperWidth, 0);
  sideShade.addColorStop(0, 'rgba(30, 26, 20, 0.08)');
  sideShade.addColorStop(0.055, 'rgba(30, 26, 20, 0)');
  sideShade.addColorStop(0.945, 'rgba(30, 26, 20, 0)');
  sideShade.addColorStop(1, 'rgba(30, 26, 20, 0.085)');
  ctx.fillStyle = sideShade;
  ctx.fillRect(paperX, frameTop, paperWidth, paperHeight);

  // Subtle thermal paper speckling
  ctx.fillStyle = 'rgba(34, 35, 38, 0.022)';
  for (let i = 0; i < 420; i += 1) {
    const gx = paperX + ((i * 73) % paperWidth);
    const gy = frameTop + ((i * 197) % paperHeight);
    ctx.fillRect(gx, gy, 2, 2);
  }

  // 3. Receipt typography & graphics
  const leftX = paperX + innerPadX;
  const rightX = paperX + paperWidth - innerPadX;
  const centerX = canvasWidth / 2;
  let y = frameTop + 56;

  // Brand micro header
  ctx.fillStyle = '#222326';
  ctx.font = `700 20px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('NOEL THERMAL // ISSUE 26', leftX, y);

  ctx.textAlign = 'right';
  ctx.font = `500 18px ${MONO_FONT}`;
  ctx.fillStyle = 'rgba(34, 35, 38, 0.65)';
  ctx.fillText(receipt.timeStr, rightX, y);

  y += 30;
  ctx.textAlign = 'left';
  ctx.font = `600 21px ${MONO_FONT}`;
  ctx.fillStyle = '#222326';
  ctx.fillText(`${receipt.dateStr} // NO.${receipt.serial}`, leftX, y);

  y += 22;
  drawDashedLine(ctx, leftX, rightX, y);

  // 4. 1-bit Pixel Art Christmas Tree
  y += 28;
  const treeW = PIXEL_TREE_COLS * pixelScale;
  const treeStartX = Math.round(centerX - treeW / 2);
  ctx.fillStyle = '#222326';

  for (let row = 0; row < PIXEL_TREE_HEIGHT; row += 1) {
    const line = PIXEL_TREE_ROWS[row];
    for (let col = 0; col < PIXEL_TREE_COLS; col += 1) {
      if (line[col] === '#') {
        ctx.fillRect(
          treeStartX + col * pixelScale,
          y + row * pixelScale,
          pixelScale,
          pixelScale
        );
      }
    }
  }

  y += PIXEL_TREE_HEIGHT * pixelScale + 26;
  drawDashedLine(ctx, leftX, rightX, y);

  // 5. Dear / Literary Blessing / Poetic Signature + Seal
  y += 44;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(34, 35, 38, 0.56)';
  ctx.font = `italic 500 21px "Baskerville", "New York", Georgia, serif`;
  ctx.fillText('Dear', leftX, y);

  ctx.fillStyle = '#222326';
  ctx.font = `600 24px ${SERIF_FONT}`;
  ctx.fillText(receipt.payload.to || '远方的你', leftX + 56, y);

  y += 48;
  ctx.fillStyle = '#1F2024';
  ctx.font = `400 28px ${SERIF_FONT}`;
  msgLines.forEach((line) => {
    ctx.fillText(line, leftX, y);
    y += 46;
  });

  y += 18;
  // Calligraphic / italic signature name matching opening recipient weight (600)
  const sigName = receipt.payload.from || '冬日来信';
  const sigRightX = rightX;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#222326';
  ctx.font = `italic 600 29px ${SIGNATURE_FONT}`;
  const sigWidth = ctx.measureText(sigName).width;
  ctx.fillText(sigName, sigRightX, y);

  // Subtle underline beneath signature
  ctx.strokeStyle = 'rgba(34, 35, 38, 0.24)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(sigRightX - sigWidth, y + 6);
  ctx.lineTo(sigRightX, y + 6);
  ctx.stroke();

  // Quiet italic 'Yours,' + hairline dash before signature
  const prefixRightX = sigRightX - sigWidth - 10;
  ctx.fillStyle = 'rgba(34, 35, 38, 0.5)';
  ctx.font = `italic 400 20px "Baskerville", "New York", Georgia, serif`;
  const prefixWidth = ctx.measureText('Yours,').width;
  ctx.fillText('Yours,', prefixRightX, y - 1);

  ctx.strokeStyle = 'rgba(34, 35, 38, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(prefixRightX - prefixWidth - 36, y - 7);
  ctx.lineTo(prefixRightX - prefixWidth - 10, y - 7);
  ctx.stroke();

  // 6. Winter Mood Prescription / Lucky Fortune Box
  y += 34;
  const boxTop = y;
  ctx.strokeStyle = 'rgba(34, 35, 38, 0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(leftX, boxTop, contentWidth, fortuneBoxH);

  // Top label bar inside prescription box
  ctx.fillStyle = '#222326';
  ctx.fillRect(leftX, boxTop, contentWidth, 38);

  ctx.fillStyle = '#F7F5F0';
  ctx.font = `700 17px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`WINTER RX // ${receipt.fortune.code}`, leftX + 16, boxTop + 25);

  ctx.textAlign = 'right';
  ctx.font = `600 17px ${SERIF_FONT}`;
  ctx.fillText(receipt.fortune.label, rightX - 16, boxTop + 25);

  // Fortune body text
  ctx.fillStyle = '#222326';
  ctx.textAlign = 'left';
  ctx.font = `400 22px ${SERIF_FONT}`;
  let fy = boxTop + 72;
  fortuneLines.forEach((line) => {
    ctx.fillText(line, leftX + 20, fy);
    fy += 34;
  });

  y = boxTop + fortuneBoxH + 34;

  // 7. Timestamp Barcode
  const barcode = generateTimestampBarcode(receipt.timestampMs, receipt.serial);
  const barcodeWidth = contentWidth - 40;
  const barcodeX = leftX + 20;
  const barcodeH = 66;
  const unitW = barcodeWidth / barcode.totalUnits;

  ctx.fillStyle = '#222326';
  barcode.bars.forEach((bar) => {
    ctx.fillRect(
      barcodeX + bar.x * unitW,
      y,
      Math.max(1.2, bar.width * unitW),
      barcodeH
    );
  });

  y += barcodeH + 24;
  ctx.textAlign = 'center';
  ctx.font = `500 17px ${MONO_FONT}`;
  ctx.fillStyle = 'rgba(34, 35, 38, 0.72)';
  ctx.fillText(barcode.label, centerX, y);

  y += 28;
  drawDashedLine(ctx, leftX, rightX, y, 'rgba(34, 35, 38, 0.34)');

  y += 28;
  ctx.font = `500 15px ${MONO_FONT}`;
  ctx.fillStyle = 'rgba(34, 35, 38, 0.48)';
  ctx.fillText('MERRY CHRISTMAS  ·  KEEP WARM', centerX, y);

  ctx.restore();

  // Footer caption on dark workbench frame
  ctx.textAlign = 'center';
  ctx.font = `500 16px ${MONO_FONT}`;
  ctx.fillStyle = 'rgba(247, 245, 240, 0.38)';
  ctx.fillText(
    'PRINTED BY NOEL-26 THERMAL  //  TAP & HOLD TO SAVE',
    centerX,
    canvasHeight - 54
  );

  return canvas.toDataURL('image/png');
}
