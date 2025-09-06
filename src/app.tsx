import type { ResolvedSource } from './components/sources/panel';

import { ColorModeProvider } from '@kobalte/core/color-mode';
import { createResource } from 'solid-js';

import { MorpherCanvas } from './components/morpher-canvas';
import { MorphContextProvider } from './components/morpher-context';
import { SourcesPanel } from './components/sources/panel';
import { createFaceLandmarker } from './libs/vision';

async function loadImage(url: string): Promise<HTMLImageElement> {
	const img = new Image();
	img.crossOrigin = 'anonymous';
	img.src = url;
	await new Promise<void>((resolve, reject) => {
		img.onload = () => resolve();
		img.onerror = () => reject(new Error('Image failed to load'));
	});
	return img;
}

const DEFAULT_SOURCES = [
	{
		name: 'Barack Obama',
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/President_Barack_Obama%2C_2012_portrait_crop.jpg/500px-President_Barack_Obama%2C_2012_portrait_crop.jpg',
	},
	{
		name: 'George W. Bush',
		url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/George-W-Bush.jpeg/500px-George-W-Bush.jpeg',
	},
];

export default function App() {
	const [sources, { mutate }] = createResource(
		() => DEFAULT_SOURCES,
		async (sources) => {
			const detector = await createFaceLandmarker();

			const resolved: ResolvedSource[] = [];
			const images = await Promise.all(
				sources.map(source => loadImage(source.url)),
			);
			for (const [index, source] of sources.entries()) {
				const image = images[index];
				const detected = await detector.detect(image);
				const [landmarks] = detected.faceLandmarks;
				resolved.push({
					...source,
					image,
					weight: 1,
					landmarks,
				});
			}

			return resolved;
		},
	);

	return (
		<ColorModeProvider>
			<MorphContextProvider>
				<main class="grid grid-cols-1 min-h-screen gap-6 p-4 lg:grid-cols-4 lg:overflow-hidden">
					<MorpherCanvas />
					<SourcesPanel />
				</main>
			</MorphContextProvider>
		</ColorModeProvider>
	);
}
