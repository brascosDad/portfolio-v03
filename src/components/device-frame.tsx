interface DeviceFrameProps {
  kind: "laptop" | "desktop";
  children: React.ReactNode;
}

// A screen recording shown in the device it ran on: a laptop, or a desktop monitor on
// its stand. Drawn in CSS so it stays sharp at any size; the recording sits inside at
// its own size, never scaled up.
export function DeviceFrame({ kind, children }: DeviceFrameProps) {
  return (
    <div className={`device device-${kind}`}>
      <div className="device-screen"><div className="device-glass">{children}</div></div>
      {kind === "laptop" ? <div className="device-base" /> : <div className="device-stand"><span /><i /></div>}
    </div>
  );
}
