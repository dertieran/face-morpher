import type { FaceLandmarkerResult } from '@mediapipe/tasks-vision';

import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

async function createVisionResolver() {
	return FilesetResolver.forVisionTasks(
		'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm',
	);
}

const modelAssetPath = `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`;
export async function createFaceLandmarker() {
	const vision = await createVisionResolver();
	return FaceLandmarker.createFromOptions(vision, {
		baseOptions: { modelAssetPath, delegate: 'GPU' },
		outputFaceBlendshapes: true,
		runningMode: 'IMAGE',
		numFaces: 1,
	});
}

async function settled<T>(promise?: Promise<T>) {
	try {
		await promise;
	}
	catch (error) {

	}
}

export type ImageSource = ImageBitmap | HTMLImageElement | HTMLCanvasElement | OffscreenCanvas;

export class LazyFaceLandmarker {
	#promise?: Promise<FaceLandmarker>;

	#queue?: Promise<FaceLandmarkerResult>;

	async detect(image: ImageSource) {
		this.#queue = settled(this.#queue).then(() => this.#detect(image));
		return this.#queue;
	}

	async #detect(image: TexImageSource) {
		const landmarker = await this.#landmarker();
		return landmarker.detect(image);
	}

	#landmarker() {
		if (!this.#promise) {
			const promise = createFaceLandmarker();
			this.#promise = promise;
			promise.catch(() => this.#promise = undefined);
		}

		return this.#promise;
	}
}

export const landmarker = new LazyFaceLandmarker();
