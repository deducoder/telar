/** Reads one frame of a video and returns the text of the QR in it, or null. */
export interface Detector {
    /** Milliseconds between reads. */
    interval: number;
    detect: (video: HTMLVideoElement) => Promise<string | null>;
}
export declare function createDetector(): Promise<Detector>;
