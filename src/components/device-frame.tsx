interface DeviceFrameProps {
  kind: "laptop" | "desktop" | "phone";
  // A phone screenshot that already shows its own status bar and island leaves this off
  island?: boolean;
  // A set width, for prototypes built at a fixed size
  width?: number;
  // A monitor that runs off the bottom of its card: only the stand's neck shows
  crop?: boolean;
  children: React.ReactNode;
}

// A recording or screenshot shown in the device it ran on: a laptop, a desktop monitor
// on its stand, or a phone. Drawn in CSS so it stays sharp at any size; the screen sits
// inside at its own size, centered, never scaled up.
export function DeviceFrame({ kind, island = false, width, crop = false, children }: DeviceFrameProps) {
  return (
    <div className={`device device-${kind}${crop ? " device-cropped" : ""}`} style={width ? { width, maxWidth: width } : undefined}>
      <div className="device-screen">
        {kind === "phone" && island && <span className="device-island" />}
        {kind === "phone" && <span className="device-side" />}
        <div className="device-glass">{children}</div>
      </div>
      {kind === "laptop" && <div className="device-base" />}
      {kind === "desktop" && <div className="device-stand"><span /><i /></div>}
    </div>
  );
}
