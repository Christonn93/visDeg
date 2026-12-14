import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "cn";

/** Stabile React-nøkler for tommelfingrene, uten å bruke posisjon som nøkkel. */
function buildThumbKeys(values: readonly number[]): string[] {
	const seen = new Map<string, number>();
	return values.map((value) => {
		const base = `thumb-${value}`;
		const count = (seen.get(base) ?? 0) + 1;
		seen.set(base, count);
		return `${base}-${count}`;
	});
}

/** Verdiene som bestemmer hvor mange tommelfingre som skal tegnes. */
function resolveValues({
	value,
	defaultValue,
	min,
	max,
}: {
	value?: number | readonly number[];
	defaultValue?: number | readonly number[];
	min?: number;
	max?: number;
}): readonly number[] {
	if (Array.isArray(value)) {
		return value;
	}
	if (Array.isArray(defaultValue)) {
		return defaultValue;
	}
	return [min ?? 0, max ?? 100];
}

function Slider({
	className,
	defaultValue,
	value,
	min = 0,
	max = 100,
	...props
}: SliderPrimitive.Root.Props) {
	const _values = resolveValues({ value, defaultValue, min, max });
	// Hver tommelfinger får en nøkkel basert på verdien sin. Verdier kan
	// gjentas, derfor nummereres like verdier fortløpende.
	const thumbKeys = buildThumbKeys(_values);

	return (
		<SliderPrimitive.Root
			className={cn("data-vertical:h-full data-horizontal:w-full", className)}
			data-slot="slider"
			defaultValue={defaultValue}
			max={max}
			min={min}
			thumbAlignment="edge"
			value={value}
			{...props}
		>
			<SliderPrimitive.Control className="relative flex w-full touch-none select-none items-center data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col data-disabled:opacity-50">
				<SliderPrimitive.Track
					className="relative grow select-none overflow-hidden rounded-2xl bg-input/90 data-horizontal:h-1 data-vertical:h-full data-horizontal:w-full data-vertical:w-1"
					data-slot="slider-track"
				>
					<SliderPrimitive.Indicator
						className="select-none bg-primary data-horizontal:h-full data-vertical:w-full"
						data-slot="slider-range"
					/>
				</SliderPrimitive.Track>
				{_values.map((_, position) => (
					<SliderPrimitive.Thumb
						className="block size-4 shrink-0 select-none rounded-2xl bg-white not-dark:bg-clip-padding shadow-md ring-1 ring-black/10 transition-[color,box-shadow] duration-200 hover:ring-4 hover:ring-ring/30 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50"
						data-slot="slider-thumb"
						key={thumbKeys[position]}
					/>
				))}
			</SliderPrimitive.Control>
		</SliderPrimitive.Root>
	);
}

export { Slider };
