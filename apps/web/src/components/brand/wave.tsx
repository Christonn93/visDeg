export function Wave({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			preserveAspectRatio="none"
			viewBox="0 0 600 120"
		>
			<path
				d="M2 82c62-58 124-58 186 0s124 58 186 0 124-58 186 0"
				stroke="var(--brand-turquoise)"
				strokeLinecap="round"
				strokeWidth="7"
			/>
			<path
				d="M24 104c58-42 116-42 174 0s116 42 174 0 116-42 174 0"
				opacity=".7"
				stroke="var(--brand-lilac)"
				strokeLinecap="round"
				strokeWidth="5"
			/>
		</svg>
	);
}
