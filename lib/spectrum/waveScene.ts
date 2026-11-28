/**
 * Plane electromagnetic wave delegated to our zero-dependency lib/viz/wave3d projector.
 * Eliminates the ~600 KB Three.js bundle on /espectro/onda while preserving full 3D orbit,
 * instant load, and 0% CPU/GPU usage when paused or unfocused.
 */
export { mountWave3D as mountWave, type Polarization, type WaveHandle, type WaveView } from '../viz/wave3d';
