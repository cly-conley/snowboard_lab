let cachedWebGLSupport: boolean | null = null

export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  if (cachedWebGLSupport !== null) return cachedWebGLSupport
  try {
    const canvas = document.createElement('canvas')
    const opts: WebGLContextAttributes = { failIfMajorPerformanceCaveat: false }
    const gl =
      (canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', opts) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', opts) as WebGLRenderingContext | null)

    if (!gl) {
      cachedWebGLSupport = false
      return false
    }

    const loseExt = gl.getExtension('WEBGL_lose_context')
    loseExt?.loseContext()
    cachedWebGLSupport = true
    return true
  } catch {
    cachedWebGLSupport = false
    return false
  }
}
