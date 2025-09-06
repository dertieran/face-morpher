import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

import type { ImageSource } from '@/libs/vision';

import { For } from 'solid-js';

import { LandmarksCanvas } from '../landmarks-canvas';
import { useMorphContext } from '../morpher-context';
import { Card, CardContent } from '../ui/card';
import {
	Slider,
	SliderFill,
	SliderThumb,
	SliderTrack,
} from '../ui/slider';
import { AddImageUrlButton } from './url';

const percent = new Intl.NumberFormat(undefined, {
	style: 'unit',
	unit: 'percent',
});

export interface ResolvedSource {
	name: string;
	url: string;
	weight: number;
	image: ImageSource;
	landmarks: NormalizedLandmark[];
}

function SourceWeightSlider(props: {
	weight: number;
	update: (weight: number) => void;
}) {
	return (
		<Slider
			defaultValue={[props.weight * 100]}
			onChangeEnd={values => props.update(values[0] / 100)}
			getValueLabel={params => percent.format(params.values[0])}
			class="space-y-3"
		>
			<SliderTrack>
				<SliderFill />
				<SliderThumb />
			</SliderTrack>
		</Slider>
	);
}

export function SourcesPanel() {
	const [state, { setInputs }] = useMorphContext();
	return (
		<div class="h-full max-w-lg w-full p-4 space-y-4 lg:overflow-auto">
			<div class="flex items-center justify-end">
				<AddImageUrlButton />
			</div>

			<For each={state.inputs}>
				{(input, index) => (
					<Card>
						<CardContent class="p-4 space-y-4">
							<LandmarksCanvas
								image={input.image}
								landmarks={input.landmarks}
							/>
							<SourceWeightSlider
								weight={input.weight}
								update={weight => setInputs(sources => sources.toSpliced(index(), 1, { ...sources[index()], weight }))}
							/>
						</CardContent>
					</Card>
				)}
			</For>
		</div>
	);
}
