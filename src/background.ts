import { runDetection } from "./core/detector";
import type { ObjectDetectionPipelineSingle } from "@huggingface/transformers";


console.log('[AI Detector] Background script loaded.');

interface DetectionRequest {
    success: boolean;
    result?: ObjectDetectionPipelineSingle[];
    error?: string;
}

interface ClickCoords {
    x: number;
    y: number;
}

interface DetectObjectsMessage {
    type: 'DETECT_OBJECTS';
    image: string;
    clickCoords: ClickCoords;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse: (response: DetectionRequest) => void) => {
    if (message.type === 'DETECT_OBJECTS') {
        const detectMessage = message as DetectObjectsMessage;
        handleInference(detectMessage.image, detectMessage.clickCoords, sendResponse);

        return true;
    }
    return false;
});

async function handleInference(image: string, clickCoords: ClickCoords, sendResponse?: (response: DetectionRequest) => void) {
    try {
        console.log('Detecting objects in image...');
        const result = await runDetection(image);

        if (!result || result.length === 0) {
            console.log('No objects detected.');
            if (sendResponse) {
                sendResponse({ success: true, result: [] });
                return;
            }
        }

        console.log('Detection result:', result);
        const targetObject = result.find((obj) => {
            const { xmin, xmax, ymin, ymax } = obj.box;
            return clickCoords.x >= xmin && clickCoords.x <= xmax && clickCoords.y >= ymin && clickCoords.y <= ymax;
        });

        if (targetObject) {
            console.log('Object', targetObject);
            console.log(`Clicked on object: ${targetObject.label} (confidence: ${targetObject.score.toFixed(2)})`);
            console.log('Object coordinates:', targetObject.box);
        } else {
            console.log('Clicked outside detected objects.');
        }

        if (sendResponse) {
            sendResponse({ success: true, result });
        }
    } catch (error) {
        console.error('Error during detection:', error);
        if (sendResponse) {
            sendResponse({ success: false, error: String(error) });
        }
    }
}