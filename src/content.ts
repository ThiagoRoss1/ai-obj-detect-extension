/**
 * Content Script — runs inside every web page.
 *
 * For now this just logs a message so you can confirm the extension loaded.
 * Next steps (implement one at a time):
 *   1. Detect <video> elements on the page
 *   2. On click, capture the current video frame via Canvas
 *   3. Send the frame to the detector (YOLO)
 *   4. Show an overlay with detected object + translation
 *   5. Save to IndexedDB
 */

function captureSourceFrame(source: HTMLVideoElement | HTMLImageElement) {
    const canvas = document.createElement('canvas');
    canvas.width = (source as HTMLVideoElement).videoWidth || (source as HTMLImageElement).naturalWidth;
    canvas.height = (source as HTMLVideoElement).videoHeight || (source as HTMLImageElement).naturalHeight;
    const ctx = canvas.getContext('2d');

    ctx?.drawImage(source, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL('image/jpeg', 0.8);
}

document.addEventListener('click', (event) => {
    if (event.shiftKey) {
        const target = event.target as HTMLElement;
        const isMedia = target instanceof HTMLVideoElement || target instanceof HTMLImageElement;
        if (isMedia) {
            const media = target as HTMLVideoElement | HTMLImageElement;
            const rect = target.getBoundingClientRect();

            const realWidth = (media as HTMLVideoElement).videoWidth || (media as HTMLImageElement).naturalWidth;
            const realHeight = (media as HTMLVideoElement).videoHeight || (media as HTMLImageElement).naturalHeight;

            const clickCoords = {
                x: ((event.clientX - rect.left) / rect.width) * realWidth,
                y: ((event.clientY - rect.top) / rect.height) * realHeight,
            };

            const imageSource = target instanceof HTMLImageElement
                ? (target.currentSrc || target.src)
                : (() => {
                    try {
                        return captureSourceFrame(target);
                    } catch (error) {
                        console.error('Failed to capture video frame. The source may block canvas read due to CORS/DRM.', error);
                        return null;
                    }
                })();

            if (!imageSource) {
                return;
            }

            chrome.runtime.sendMessage({ type: 'DETECT_OBJECTS', image: imageSource, clickCoords }, (response) => {
                if (response?.success) {
                    console.log('Detection results received:', response.result);
                } else if (response?.error) {
                    console.error('Detection error:', response.error);
                }
            })
            console.log('Captured source frame:', imageSource.substring(0, 100) + "...");
        }
    }
})

console.log('[AI Detector] Content script loaded on:', window.location.href);
