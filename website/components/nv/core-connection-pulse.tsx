import {
  coreConnectionPath,
  coreConnections,
} from "./core-connection-geometry";

const signalLayers = [
  { length: 0.085, width: 6, opacity: 0.045 },
  { length: 0.055, width: 2.8, opacity: 0.16 },
  { length: 0.028, width: 1.5, opacity: 0.5 },
  { length: 0.009, width: 1, opacity: 0.85 },
] as const;

function SignalTrack({
  path,
  entry,
}: {
  path: string;
  entry: { x: number; y: number };
}) {
  return (
    <>
      <g data-signal-travel opacity="0" strokeLinecap="round">
        {signalLayers.map(({ length, width, opacity }, i) => (
          <path
            key={length}
            d={path}
            data-connection-path=""
            data-signal-length={length}
            pathLength="1"
            strokeDasharray="0 2"
            strokeWidth={width}
            strokeOpacity={opacity}
            stroke={i === 3 ? "#dfeaff" : undefined}
          />
        ))}
      </g>
      <circle
        data-signal-arrival
        cx={entry.x}
        cy={entry.y}
        r="3"
        stroke="var(--core)"
        strokeWidth="1"
        fill="var(--core)"
        fillOpacity=".08"
        opacity="0"
      />
    </>
  );
}

export function CoreConnectionPulse() {
  return (
    <g className="connection-pulses" pointerEvents="none">
      {coreConnections.map(({ name, origin, entry }) => {
        const path = coreConnectionPath(origin, entry);
        return (
          <g key={name} data-core-signal={name} stroke={`var(--${name})`}>
            <path
              d={path}
              data-connection-path=""
              strokeOpacity=".55"
              strokeWidth="1.4"
            />
            <path
              className="connection-highlight"
              d={path}
              data-connection-path=""
              opacity="0"
              strokeWidth="2"
            />
            <SignalTrack path={path} entry={entry} />
          </g>
        );
      })}
    </g>
  );
}
