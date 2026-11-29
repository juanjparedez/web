/**
 * Shared browser Web Audio runtime: singleton AudioContext with tab-hide suspension,
 * click-free resume helper, and unified master gain + limiter + optional analyser bus.
 */

let sharedContext: AudioContext | null = null;
let visibilityBound = false;
let keepAliveCount = 0;
let playbackHolders = 0;

function suspendWhenHidden(): void {
  if (typeof document === 'undefined' || !sharedContext) return;
  if (document.visibilityState === 'hidden' && keepAliveCount === 0 && sharedContext.state === 'running') {
    void sharedContext.suspend().catch(() => {});
  }
}

export function acquireAudioKeepAlive(): () => void {
  keepAliveCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    keepAliveCount = Math.max(0, keepAliveCount - 1);
  };
}

export function getAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('AudioContext is only available in the browser');
  }
  if (!sharedContext || sharedContext.state === 'closed') {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedContext = new Ctor();
  }
  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    document.addEventListener('visibilitychange', suspendWhenHidden);
  }
  return sharedContext;
}

export function acquireAudioContext(): AudioContext {
  playbackHolders += 1;
  return getAudioContext();
}

export function releaseAudioContext(): void {
  playbackHolders = Math.max(0, playbackHolders - 1);
  if (playbackHolders === 0 && keepAliveCount === 0 && sharedContext && sharedContext.state !== 'closed') {
    const closing = sharedContext;
    sharedContext = null;
    void closing.close().catch(() => {});
  }
}

export async function ensureAudioRunning(existing?: AudioContext | null): Promise<AudioContext> {
  const ctx = existing && existing.state !== 'closed' ? existing : getAudioContext();
  if (ctx.state !== 'running') {
    await ctx.resume();
  }
  return ctx;
}

export interface MasterChain {
  input: GainNode;
  output: AudioNode;
  analyser: AnalyserNode | null;
}

export function createMasterChain(
  ctx: BaseAudioContext,
  volume: number,
  withAnalyser = false,
): MasterChain {
  const input = ctx.createGain();
  input.gain.value = volume;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -4;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  input.connect(limiter);

  if (!withAnalyser) {
    return { input, output: limiter, analyser: null };
  }

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.78;
  limiter.connect(analyser);
  return { input, output: analyser, analyser };
}
