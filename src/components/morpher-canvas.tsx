import { createRenderEffect } from 'solid-js';

import { morph } from '@/libs/morph';

import { useMorphContext } from './morpher-context';

export function MorpherCanvas() {
	const [state] = useMorphContext();

	let canvas: HTMLCanvasElement;
	createRenderEffect(() => morph(canvas, state.inputs.filter(i => i.weight > 0), state.total));

	return (
		<div class="flex items-center justify-center lg:col-span-3">
			<canvas class="h-auto max-w-xl w-full" ref={canvas} width={720} height={720} />
		</div>
	);
}
