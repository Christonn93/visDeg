import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

export function ErrorComponent({ error, reset }: ErrorComponentProps) {
	console.error(error);
	const router = useRouter();

	return (
		<div className="flex min-h-screen items-center justify-center bg-background px-4">
			<div className="max-w-md text-center">
				<h1 className="font-semibold text-foreground text-xl tracking-tight">
					This page didn't load
				</h1>
				<p className="mt-2 text-muted-foreground text-sm">
					Something went wrong on our end. You can try refreshing or head back
					home.
				</p>
				<div className="mt-6 flex flex-wrap justify-center gap-2">
					<button
						className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
						onClick={() => {
							router.invalidate();
							reset();
						}}
						type="button"
					>
						Try again
					</button>
					<a
						className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 font-medium text-foreground text-sm transition-colors hover:bg-accent"
						href="/"
					>
						Go home
					</a>
				</div>
			</div>
		</div>
	);
}
