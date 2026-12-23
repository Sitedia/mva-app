/**
 * PANO-02: draws a photo at 360 degrees on a canvas with WebGL, without a library: the fragment shader turns each pixel
 * of the view into a direction, and reads the photo (an equirectangular projection, 2:1) in that direction.
 */

/**
 * Where the reader looks, in radians: `yaw` around the car, 0 at the centre of the photo; `pitch` up or down; and how
 * close: `zoom`, 1 for the whole view.
 */
export type PanoramaLook = { yaw: number; pitch: number; zoom: number };

/** One step of a gesture: its move in pixels, and how much two fingers spread (1: not at all). */
export type PanoramaMove = { x: number; y: number; spread: number };

/**
 * The longer side of the view: 90 degrees, as the eye sees the inside of a car without the deformation of a fisheye. On
 * a screen held upright (PANO-05), it is the height: the width narrows, rather than the height reaching around.
 */
const HALF_VIEW = Math.tan(Math.PI / 4);

/** Over the whole screen, the reader may step back to zoom 0.5; in the text, the photo would bend too much below 1. */
export const MIN_ZOOM = 0.5;

/** Over the whole screen, the view starts a little wider than in the text, and may still step back. */
export const FULL_SCREEN_ZOOM = 0.8;

/** Closer, the pixels of the photo show. */
const MAX_ZOOM = 3;

/** Straight up and straight down are out of reach: the photo is the most deformed there. */
const MAX_PITCH = Math.PI / 3;

const VERTEX_SHADER = `#version 300 es
// One triangle larger than the canvas, from the index of its corners.
out vec2 position;
void main() {
  position = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 position;
out vec4 color;
uniform sampler2D photo;
uniform vec2 halfView;
uniform vec2 direction;
const float PI = 3.141592653589793;
void main() {
  vec3 ray = normalize(vec3(position * halfView, 1.0));
  float sine = sin(direction.y);
  float cosine = cos(direction.y);
  ray = vec3(ray.x, ray.y * cosine + ray.z * sine, ray.z * cosine - ray.y * sine);
  float longitude = atan(ray.x, ray.z) + direction.x;
  float latitude = asin(clamp(ray.y, -1.0, 1.0));
  color = texture(photo, vec2(longitude / (2.0 * PI) + 0.5, 0.5 - latitude / PI));
}`;

/**
 * The half-width and the half-height of the view, on the plane one unit in front of the eye: the longer side sees 90
 * degrees (PANO-05), the other the same pixels at the same scale.
 */
export function viewHalves(width: number, height: number, zoom: number): [number, number] {
  const half = HALF_VIEW / zoom;
  return width >= height ? [half, (half * height) / width] : [(half * width) / height, half];
}

/**
 * The look after a move on a view whose longer side is `size` pixels: the photo follows the fingers, at any zoom, on
 * a screen held across or upright.
 */
export function movedLook(
  from: PanoramaLook,
  move: PanoramaMove,
  size: number,
  minZoom = 1,
): PanoramaLook {
  const zoom = Math.min(MAX_ZOOM, Math.max(minZoom, from.zoom * move.spread));
  const radiansPerPixel = (2 * HALF_VIEW) / (size * zoom);
  const pitch = from.pitch + move.y * radiansPerPixel;
  return {
    yaw: from.yaw - move.x * radiansPerPixel,
    pitch: Math.min(MAX_PITCH, Math.max(-MAX_PITCH, pitch)),
    zoom,
  };
}

/** The function that draws the photo as the reader looks at it, or null when the browser can't (the flat photo stays). */
export function createPanoramaView(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
): ((look: PanoramaLook) => void) | null {
  // The buffer is kept for the recording of the session (ANA-09), which reads the canvas between two draws.
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  if (!gl || photo.naturalWidth > Number(gl.getParameter(gl.MAX_TEXTURE_SIZE))) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  // No mipmap: at the back of the car, where the two edges of the photo meet, it would draw a line.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const halfView = gl.getUniformLocation(program, 'halfView');
  const directionUniform = gl.getUniformLocation(program, 'direction');
  return ({ yaw, pitch, zoom }) => {
    const density = window.devicePixelRatio;
    const width = Math.round(canvas.clientWidth * density);
    const height = Math.round(canvas.clientHeight * density);
    // Setting the size of a canvas clears it: only when it changes.
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(halfView, ...viewHalves(width, height, zoom));
    gl.uniform2f(directionUniform, yaw, pitch);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** The pixels that one line of a wheel stands for, when the browser counts in lines (Firefox). */
const WHEEL_LINE = 40;

/** How much one turn of the wheel brings the photo closer: a notch of about 100 pixels, by a fifth. */
const WHEEL_STEP = 0.002;

/**
 * PANO-07: the spread that a turn of the wheel stands for: up brings closer, down steps back, by the same ratio, so that
 * a notch up and a notch down come back to the same zoom.
 */
export function wheelSpread(deltaY: number, deltaMode: number): number {
  // A page of the wheel (deltaMode 2) stands for a screen of about 800 pixels.
  const perUnit = deltaMode === 1 ? WHEEL_LINE : 1;
  const pixels = deltaY * (deltaMode === 2 ? 800 : perUnit);
  return Math.exp(-pixels * WHEEL_STEP);
}
