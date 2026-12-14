export type Spring = {
    position: number;
    velocity: number;
    target: number;
    stiffness: number;
    damping: number;
};
export type SpringPresetName = "snappy" | "smooth" | "gentle";
export declare const SPRING_PRESETS: Record<SpringPresetName, {
    stiffness: number;
    damping: number;
}>;
export declare function spring(position: number, stiffness: number, damping: number): Spring;
export declare function springPreset(position: number, preset?: SpringPresetName): Spring;
export declare function snap(s: Spring, position: number): void;
export interface SpringAxis {
    x: number;
    v: number;
}
export declare function stepDampedSpring(axis: SpringAxis, target: number, stiffness: number, damping: number, dt: number): void;
export declare function advanceSprings(springs: readonly Spring[], elapsed: number): boolean;
export declare function playSprings(springs: readonly Spring[], paint: () => void): () => void;
