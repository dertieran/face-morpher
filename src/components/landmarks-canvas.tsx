import type { ImageSource } from '@/libs/vision';

import { flavors } from '@catppuccin/palette';
import { DrawingUtils, FaceLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision';
import { createEffect } from 'solid-js';

export function LandmarksCanvas(props: { image: ImageSource; landmarks: NormalizedLandmark[] }) {
	let canvas: HTMLCanvasElement;
	createEffect(() => {
		canvas.width = props.image.width;
		canvas.height = props.image.height;

		const ctx = canvas.getContext('2d');
		ctx.drawImage(props.image, 0, 0);

		if (props.landmarks.length) {
			const utils = new DrawingUtils(ctx);
			utils.drawConnectors(
				props.landmarks,
				FaceLandmarker.FACE_LANDMARKS_TESSELATION,
				{ color: `${flavors.mocha.colors.text.hex}40`, lineWidth: 1 },
			);
			utils.close();
		}
	});

	return <canvas class="h-auto w-full" ref={canvas} />;
}
