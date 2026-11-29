const NATIVE_MS = 150;
/** The library reads in JavaScript: a few reads a second, on a small canvas, to spare the battery. */
const FALLBACK_MS = 300;
const FALLBACK_WIDTH = 480;
export async function createDetector() {
    const Native = globalThis.BarcodeDetector;
    if (Native) {
        const native = new Native({ formats: ['qr_code'] });
        return {
            interval: NATIVE_MS,
            detect: async (video) => (await native.detect(video))[0]?.rawValue ?? null
        };
    }
    const { default: jsQR } = await import('jsqr');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    return {
        interval: FALLBACK_MS,
        detect: async (video) => {
            if (!context || !video.videoWidth)
                return null;
            const scale = Math.min(1, FALLBACK_WIDTH / video.videoWidth);
            canvas.width = Math.round(video.videoWidth * scale);
            canvas.height = Math.round(video.videoHeight * scale);
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const frame = context.getImageData(0, 0, canvas.width, canvas.height);
            return jsQR(frame.data, frame.width, frame.height, { inversionAttempts: 'dontInvert' })?.data ?? null;
        }
    };
}
