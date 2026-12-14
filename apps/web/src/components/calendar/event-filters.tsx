import {
	categoryLabel,
	EVENT_CATEGORIES,
	EVENT_FORMATS,
	type EventCategoryId,
	type EventFormatId,
	formatLabel,
} from "@visDeg/api/calendar/constants";

interface EventFiltersProps {
	activeCategory?: EventCategoryId;
	activeFormat?: EventFormatId;
	onChangeCategory: (category?: EventCategoryId) => void;
	onChangeFormat: (format?: EventFormatId) => void;
}

const chipBase =
	"rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const chipActive = "border-primary bg-primary text-primary-foreground";
const chipIdle =
	"border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-primary";

export function EventFilters({
	activeCategory,
	activeFormat,
	onChangeCategory,
	onChangeFormat,
}: EventFiltersProps) {
	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center gap-2">
				<span className="mr-1 font-semibold text-muted-foreground text-xs uppercase tracking-[0.16em]">
					Type
				</span>
				<button
					className={`${chipBase} ${activeCategory ? chipIdle : chipActive}`}
					onClick={() => onChangeCategory(undefined)}
					type="button"
				>
					Alle
				</button>
				{EVENT_CATEGORIES.map((category) => (
					<button
						className={`${chipBase} ${activeCategory === category.id ? chipActive : chipIdle}`}
						key={category.id}
						onClick={() =>
							onChangeCategory(
								activeCategory === category.id ? undefined : category.id
							)
						}
						type="button"
					>
						{category.label}
					</button>
				))}
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<span className="mr-1 font-semibold text-muted-foreground text-xs uppercase tracking-[0.16em]">
					Sted
				</span>
				<button
					className={`${chipBase} ${activeFormat ? chipIdle : chipActive}`}
					onClick={() => onChangeFormat(undefined)}
					type="button"
				>
					Alle
				</button>
				{EVENT_FORMATS.map((format) => (
					<button
						className={`${chipBase} ${activeFormat === format.id ? chipActive : chipIdle}`}
						key={format.id}
						onClick={() =>
							onChangeFormat(activeFormat === format.id ? undefined : format.id)
						}
						type="button"
					>
						{format.label}
					</button>
				))}
			</div>
		</div>
	);
}

export function describeFilters(
	category?: EventCategoryId,
	format?: EventFormatId
): string {
	const parts = [
		category ? categoryLabel(category) : null,
		format ? formatLabel(format) : null,
	].filter(Boolean);

	return parts.length > 0 ? parts.join(" · ") : "Alle arrangementer";
}
