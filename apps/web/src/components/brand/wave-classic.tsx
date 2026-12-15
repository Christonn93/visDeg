import { useId } from "react";

/**
 * Den forrige bølgen, tegnet ut fra kontrollpunkter og en variabel penselbredde.
 *
 * Beholdt fordi kunden kanskje foretrekker denne varianten. Den aktive bølgen
 * ligger i `wave.tsx` og bruker formen fra `animated_wave.svg` (logoen).
 * Bytt import tilbake til denne hvis den skal tas i bruk igjen.
 */

const VIEW_WIDTH = 1200;
const VIEW_HEIGHT = 118;

type Point = [number, number];

/** Catmull-Rom gjennom kontrollpunktene, så kurven blir glatt uten knekk. */
function spline(control: Point[], steps = 16): Point[] {
	const points: Point[] = [];
	for (let index = 0; index < control.length - 1; index += 1) {
		const p0 = control[index - 1] ?? control[index];
		const p1 = control[index] as Point;
		const p2 = control[index + 1] as Point;
		const p3 = control[index + 2] ?? p2;
		if (!(p0 && p1 && p2)) {
			continue;
		}

		for (let step = 0; step < steps; step += 1) {
			const t = step / steps;
			const t2 = t * t;
			const t3 = t2 * t;
			points.push([
				0.5 *
					(2 * p1[0] +
						(-p0[0] + p2[0]) * t +
						(2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
						(-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
				0.5 *
					(2 * p1[1] +
						(-p0[1] + p2[1]) * t +
						(2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
						(-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
			]);
		}
	}
	const last = control.at(-1);
	if (last) {
		points.push(last);
	}
	return points;
}

const smoothstep = (value: number) => value * value * (3 - 2 * value);

/**
 * Bredden langs strøket: null i endene, full bredde i midten. Logoen holder
 * bredden over et langt parti, derfor et platå og ikke en smal topp.
 */
function ribbonWidth(
	progress: number,
	rampUp: number,
	rampDown: number
): number {
	if (progress <= 0 || progress >= 1) {
		return 0;
	}
	if (progress < rampUp) {
		return smoothstep(progress / rampUp);
	}
	if (progress > rampDown) {
		return smoothstep((1 - progress) / (1 - rampDown));
	}
	return 1;
}

/** Bygger en lukket form rundt midtlinjen, med varierende tykkelse. */
function brushStroke(
	control: Point[],
	thickness: number,
	rampUp: number,
	rampDown: number
): string {
	const line = spline(control);
	const count = line.length;

	const top: Point[] = [];
	const bottom: Point[] = [];

	for (let index = 0; index < count; index += 1) {
		const previous = line[index - 1] ?? (line[index] as Point);
		const next = line[index + 1] ?? (line[index] as Point);
		const current = line[index] as Point;

		const dx = next[0] - previous[0];
		const dy = next[1] - previous[1];
		const length = Math.hypot(dx, dy) || 1;
		const nx = -dy / length;
		const ny = dx / length;

		const half =
			(thickness * ribbonWidth(index / (count - 1), rampUp, rampDown)) / 2;
		top.push([current[0] + nx * half, current[1] + ny * half]);
		bottom.push([current[0] - nx * half, current[1] - ny * half]);
	}

	const round = (value: number) => Number(value.toFixed(2));
	const forward = top.map(
		([x, y], index) => `${index === 0 ? "M" : "L"} ${round(x)} ${round(y)}`
	);
	const backward = bottom
		.reverse()
		.map(([x, y]) => `L ${round(x)} ${round(y)}`);

	return `${forward.join(" ")} ${backward.join(" ")} Z`;
}

/** Det turkise strøket: daler, flater ut og svinger opp i en tynn spiss. */
const TURQUOISE = brushStroke(
	[
		[16, 70],
		[120, 60],
		[250, 54],
		[380, 60],
		[500, 70],
		[610, 66],
		[720, 54],
		[830, 36],
		[940, 16],
		[1040, 6],
		[1130, 2],
		[1180, 0],
	],
	26,
	0.2,
	0.55
);

/** Det lilla strøket, som følger under og litt bak. */
const LILAC = brushStroke(
	[
		[150, 106],
		[270, 102],
		[390, 104],
		[500, 110],
		[610, 106],
		[720, 94],
		[830, 76],
		[940, 54],
		[1040, 38],
		[1120, 26],
	],
	15,
	0.26,
	0.52
);

export function ClassicWave({
	className,
	animated = true,
}: {
	className?: string;
	animated?: boolean;
}) {
	// Unik id per instans, så to bølger på samme side ikke deler klipp.
	const base = useId().replace(WAVE_ID_UNSAFE, "");

	return (
		<svg
			aria-hidden="true"
			className={`h-auto w-full${className ? ` ${className}` : ""}`}
			fill="none"
			viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
		>
			<path
				className={animated ? "animate-wave-paint" : undefined}
				d={TURQUOISE}
				fill="var(--brand-turquoise)"
				id={`wave-top-${base}`}
			/>
			<path
				className={
					animated ? "animate-wave-paint animate-wave-paint-late" : undefined
				}
				d={LILAC}
				fill="var(--brand-lilac)"
			/>
		</svg>
	);
}

/** React setter kolon i id-er; det er greit i HTML, men ikke i `url(#…)`. */
const WAVE_ID_UNSAFE = /:/g;
