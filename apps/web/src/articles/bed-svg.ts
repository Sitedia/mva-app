/** DEC-415: the colors, the marks, and the frame that the four views of a bed share. */
export const INK = '#0d0d0d';
export const BLUE = '#2f5aa8';
export const LIGHT_BLUE = '#e3ecfa';
export const GREY = '#efefef';
export const LINE = '#c9c9c9';
export const MUTED = '#5d5d5d';
export const WARNING = '#ed6c02';
export const DASHED = ' stroke-dasharray="4 3"';

type Anchor = 'start' | 'middle' | 'end';
type TextStyle = { anchor?: Anchor; color?: string; size?: number; weight?: number };

export function textAt(
  x: number,
  y: number,
  text: string,
  { anchor = 'middle', color = INK, size = 10, weight = 400 }: TextStyle = {},
): string {
  return `<text x="${tenth(x)}" y="${tenth(y)}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${escapeXml(text)}</text>`;
}

/** A size across the drawing: its line and its text under it. */
export function horizontalSize(from: number, to: number, y: number, text: string): string {
  return (
    sizeLine(`M${from} ${y - 3}v6M${from} ${y}H${to}M${to} ${y - 3}v6`) +
    textAt((from + to) / 2, y + 13, text, { color: BLUE, weight: 500 })
  );
}

/** A size up the drawing: its line and its text beside it, moved by `shift` to stay clear of the bodies. */
export function verticalSize(
  x: number,
  { from, to }: { from: number; to: number },
  text: string,
  { offset, anchor, shift = 0 }: { offset: number; anchor: Anchor; shift?: number },
): string {
  return (
    sizeLine(`M${x - 3} ${from}h6M${x} ${from}V${to}M${x - 3} ${to}h6`) +
    textAt(x + offset, (from + to) / 2 + 3.5 + shift, text, { anchor, color: BLUE, weight: 500 })
  );
}

function sizeLine(path: string): string {
  return `<path d="${path}" fill="none" stroke="${BLUE}" stroke-width="0.9"/>`;
}

/**
 * The image: on white, whatever the theme of the page, since it is also seen away from it. In a narrow image, the text
 * grows, so that it reads at 12 pixels at least on a phone.
 */
export function svgImage(
  { x, y, width, height }: { x: number; y: number; width: number; height: number },
  body: string,
): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" width="${width * 2}" height="${height * 2}" font-family="system-ui, sans-serif">`,
    '<style>@media (max-width: 460px) { text { font-size: 14px } }</style>',
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#ffffff"/>`,
    body,
    '</svg>',
  ].join('');
}

export function tenth(value: number): string {
  return value.toFixed(1);
}

function escapeXml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
