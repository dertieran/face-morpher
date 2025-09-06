import type { ImageSource } from '@/libs/vision';

import { type DialogTriggerProps, useDialogContext } from '@kobalte/core/dialog';
import { createResource, createSignal, Show } from 'solid-js';
import IconLink from '~icons/ph/link';

import { ErrorAlert } from '@/components/error-alert';
import { LandmarksCanvas } from '@/components/landmarks-canvas';
import { useMorphContext } from '@/components/morpher-context';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/dialog';
import { TextField, TextFieldRoot } from '@/components/ui/textfield';
import { landmarker } from '@/libs/vision';

async function loadImageUrl(url: string): Promise<HTMLImageElement> {
	const img = new Image();
	img.crossOrigin = 'anonymous';
	img.src = url;
	await new Promise<void>((resolve, reject) => {
		img.onload = () => resolve();
		img.onerror = () => reject(new Error('Image failed to load'));
	});
	return img;
}

function isValidUrl(input?: string) {
	if (!input)
		return false;

	try {
		const url = new URL(input);
		return url.protocol === 'https:' || url.protocol === 'http:';
	}
	catch (error) {
		return false;
	}
}

function UrlSourceTab() {
	const [url, setUrl] = createSignal<string>();
	const dialog = useDialogContext();
	const [state, { setInputs }] = useMorphContext();

	const [error, setError] = createSignal<Error>();
	const [image, setImage] = createSignal<ImageSource>();
	async function load() {
		try {
			setImage();
			setError();
			if (!isValidUrl(url()))
				return;

			setImage(await loadImageUrl(url()));
		}
		catch (error) {
			setError(error);
		}
	}

	const [landmarks] = createResource(image, async (image) => {
		if (!image)
			return;

		const { faceLandmarks } = await landmarker.detect(image);
		return faceLandmarks[0];
	});

	function add() {
		const source = { weight: 1, image: image(), landmarks: landmarks() };
		if (source.image && source.landmarks) {
			setInputs(sources => [source, ...sources]);
			dialog.close();
		}
	}

	return (
		<div class="flex flex-col gap-4 pt-4">
			<div class="flex gap-2">
				<TextFieldRoot class="flex-1" value={url()} onChange={setUrl} onKeyPress={e => e.key === 'Enter' && load()}>
					<TextField type="url" placeholder="URL" />
				</TextFieldRoot>
				<Button onClick={load} disabled={!isValidUrl(url())}>Load</Button>
			</div>
			<Show when={image()}>{image => <LandmarksCanvas image={image()} landmarks={landmarks() ?? []} />}</Show>
			<Show when={error() || landmarks.error}>{error => <ErrorAlert error={error()} />}</Show>
			<Button type="submit" disabled={!image() || !landmarks()} onClick={add}>Add Image</Button>
		</div>
	);
}

export function AddImageUrlButton() {
	return (
		<Dialog>
			<DialogTrigger
				as={(props: DialogTriggerProps) => (
					<Button variant="outline" size="icon" {...props}>
						<IconLink />
					</Button>
				)}
			/>
			<DialogContent>
				<DialogHeader />
				<UrlSourceTab />
			</DialogContent>
		</Dialog>
	);
}
