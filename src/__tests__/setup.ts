// jsdom does not implement canvas and warns on each call. A browser without a 2D context returns `null`;
// the ambient light component handles that case (no painting, plain background).
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as typeof HTMLCanvasElement.prototype.getContext
}
