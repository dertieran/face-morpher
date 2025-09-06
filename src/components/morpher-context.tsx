import type { FlowProps } from 'solid-js';

import type { FaceMorphInput } from '@/libs/morph';

import { createContext, createMemo, createSignal, useContext } from 'solid-js';

function createMorphContext() {
	const [inputs, setInputs] = createSignal<FaceMorphInput[]>([]);
	const total = createMemo(() => inputs().reduce((sum, i) => sum + i.weight, 0));

	const state = {
		get total() {
			return total();
		},
		get inputs() {
			return inputs();
		},
	};

	return [state, { setInputs }] as const;
}

const MorphContext = createContext<ReturnType<typeof createMorphContext>>();

export function useMorphContext() {
	const context = useContext(MorphContext);
	if (!context)
		throw new Error('Missing context provider.');
	return context;
}

export function MorphContextProvider(props: FlowProps) {
	return (
		<MorphContext.Provider value={createMorphContext()}>{props.children}</MorphContext.Provider>
	);
}
