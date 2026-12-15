export type NetworkView = { pitch: number; yaw: number; time: number };

export type NetworkRenderer = {
  resize: (width: number, height: number, pixelRatio: number) => void;
  draw: (view: NetworkView, active: number) => void;
  hitTest: (x: number, y: number) => number | undefined;
  dispose?: () => void;
};
