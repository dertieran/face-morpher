import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

import type { ImageSource } from './vision';

import Delaunator from 'delaunator';
import { mat3 } from 'gl-matrix';

export interface FaceMorphInput {
	image: ImageSource;
	landmarks: NormalizedLandmark[];
	weight: number;
}

function averageLandmarks(inputs: FaceMorphInput[], total: number) {
	if (inputs.length === 0)
		return new Float32Array(0);

	if (total === 0)
		throw new Error('Total weight must be > 0');

	const n = inputs[0].landmarks.length;
	const flat = new Float32Array(n * 2);
	for (let k = 0; k < inputs.length; ++k) {
		const { landmarks, weight } = inputs[k];
		for (let i = 0; i < n; ++i) {
			flat[2 * i] += (landmarks[i].x * weight) / total;
			flat[2 * i + 1] += (landmarks[i].y * weight) / total;
		}
	}
	return flat;
}

function computeAffine(src: mat3, dst: mat3) {
	const inv = mat3.create();
	if (!mat3.invert(inv, src)) {
		return;
	}

	const affine = mat3.create();
	mat3.multiply(affine, dst, inv);

	return affine;
}

function morphInput(input: FaceMorphInput, avg: Float32Array, triangles: Uint32Array) {
	const { image, landmarks } = input;

	const { width, height } = image;
	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d')!;
	canvas.height = height;
	canvas.width = width;

	for (let t = 0; t < triangles.length; t += 3) {
		const i0 = triangles[t];
		const i1 = triangles[t + 1];
		const i2 = triangles[t + 2];

		const dst = mat3.fromValues(
			avg[2 * i0] * width,
			avg[2 * i0 + 1] * height,
			1,
			avg[2 * i1] * width,
			avg[2 * i1 + 1] * height,
			1,
			avg[2 * i2] * width,
			avg[2 * i2 + 1] * height,
			1,
		);

		ctx.save();
		ctx.beginPath();
		ctx.moveTo(dst[0], dst[1]);
		ctx.lineTo(dst[3], dst[4]);
		ctx.lineTo(dst[6], dst[7]);
		ctx.closePath();
		ctx.clip();

		const src = mat3.fromValues(
			landmarks[i0].x * width,
			landmarks[i0].y * height,
			1,
			landmarks[i1].x * width,
			landmarks[i1].y * height,
			1,
			landmarks[i2].x * width,
			landmarks[i2].y * height,
			1,
		);

		const affine = computeAffine(src, dst);
		if (affine) {
			ctx.setTransform(
				affine[0],
				affine[1],
				affine[3],
				affine[4],
				affine[6],
				affine[7],
			);
		}

		ctx.drawImage(image, 0, 0, width, height);

		ctx.restore();
	}

	return canvas;
}

export async function morph(
	canvas: HTMLCanvasElement,
	inputs: FaceMorphInput[],
	total: number,
) {
	const ctx = canvas.getContext('2d')!;
	ctx.clearRect(0, 0, canvas.width, canvas.height);

	if (total === 0)
		return;

	const avg = averageLandmarks(inputs, total);
	const triangles = new Delaunator(avg).triangles;

	const morphed: Array<{ image: ImageSource; weight: number; x: number; y: number; width: number; height: number }> = [];
	for (const input of inputs) {
		if (!input.weight)
			continue;

		const image = morphInput(input, avg, triangles);

		const scale = Math.min(canvas.width / image.width, canvas.height / image.height);

		const width = image.width * scale;
		const height = image.height * scale;
		const x = (canvas.width - width) / 2;
		const y = (canvas.height - height) / 2;

		morphed.push({ image, weight: input.weight, x, y, width, height });
	}

	// Draw a blured version of the images as the background to hide the triangles
	ctx.save();
	ctx.filter = 'blur(4px)';
	for (const { image, weight, x, y, width, height } of morphed) {
		ctx.globalAlpha = weight / total;
		ctx.drawImage(image, x, y, width, height);
	}

	ctx.filter = 'none';
	ctx.restore();

	for (const { image, weight, x, y, width, height } of morphed) {
		ctx.globalAlpha = weight / total;
		ctx.drawImage(image, x, y, width, height);
	}

	ctx.globalAlpha = 1;
}
