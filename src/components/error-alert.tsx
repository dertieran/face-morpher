import IconWaring from '~icons/ph/warning';

import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function ErrorAlert(props: { error: Error }) {
	return (
		<Alert variant="destructive">
			<IconWaring class="h-4 w-4" />
			<AlertTitle>{props.error.name || 'Error'}</AlertTitle>
			<AlertDescription>
				{props.error.message ?? 'Something went wrong.'}
			</AlertDescription>
		</Alert>
	);
}
