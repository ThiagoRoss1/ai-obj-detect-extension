import { pipeline, type ObjectDetectionPipeline, type ObjectDetectionPipelineSingle } from "@huggingface/transformers";

let detector: ObjectDetectionPipeline | null = null;

export const runDetection = async (image: string): Promise<ObjectDetectionPipelineSingle[]> => {
    if (!detector) {
        detector = await pipeline<"object-detection">("object-detection", "Xenova/yolos-tiny");
    }

    if (!detector) {
        throw new Error("Failed to initialize object detection pipeline.");
    }
    
    return await detector(image) as ObjectDetectionPipelineSingle[];
};