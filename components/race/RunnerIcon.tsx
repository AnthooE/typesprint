interface RunnerIconProps {
  color: string;
  moving: boolean;
  size?: number;
  className?: string;
}

const HIP: [number, number] = [12, 13];
const SHOULDER: [number, number] = [12, 8];

interface LimbProps {
  origin: [number, number];
  length: number;
  angle: number;
  color: string;
  width: number;
}

/** A straight limb segment hanging from `origin`, rotated by `angle` degrees. */
function Limb({ origin, length, angle, color, width }: LimbProps) {
  const [x, y] = origin;
  return (
    <line
      x1={x}
      y1={y}
      x2={x}
      y2={y + length}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      transform={`rotate(${angle} ${x} ${y})`}
    />
  );
}

/**
 * Minimal runner silhouette. Two static leg/arm poses are cross-faded via a
 * stepped CSS animation (see globals.css) to fake a single, simple running
 * cycle — no per-frame JS animation loop needed.
 */
export function RunnerIcon({ color, moving, size = 28, className }: RunnerIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color}
      aria-hidden="true"
      className={`${moving ? "runner-moving" : ""} ${className ?? ""}`.trim()}
    >
      {/* head + torso, shared by both poses */}
      <circle cx="12" cy="4" r="2" />
      <line
        x1={SHOULDER[0]}
        y1={SHOULDER[1]}
        x2={HIP[0]}
        y2={HIP[1]}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Two distinct gait snapshots (not a mirrored swap of the same pair)
          so cross-fading them actually reads as motion. */}
      <g className="runner-frame-a">
        <Limb origin={HIP} length={7} angle={34} color={color} width={2} />
        <Limb origin={HIP} length={7} angle={-10} color={color} width={2} />
        <Limb origin={SHOULDER} length={5.5} angle={-20} color={color} width={1.6} />
        <Limb origin={SHOULDER} length={5.5} angle={6} color={color} width={1.6} />
      </g>

      <g className="runner-frame-b">
        <Limb origin={HIP} length={7} angle={5} color={color} width={2} />
        <Limb origin={HIP} length={7} angle={-34} color={color} width={2} />
        <Limb origin={SHOULDER} length={5.5} angle={-3} color={color} width={1.6} />
        <Limb origin={SHOULDER} length={5.5} angle={20} color={color} width={1.6} />
      </g>
    </svg>
  );
}
