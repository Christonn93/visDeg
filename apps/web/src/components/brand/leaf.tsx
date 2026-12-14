export function Leaf({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			viewBox="0 0 64 64"
		>
			<path
				d="M56 8C35 6 15 16 9 36c-2 9 1 15 5 19 4 4 10 7 19 5 20-6 30-26 23-52Z"
				fill="currentColor"
			/>
			<path
				d="M16 50C26 40 38 28 50 16"
				opacity=".8"
				stroke="var(--brand-offwhite)"
				strokeLinecap="round"
				strokeWidth="2"
			/>
			<path
				d="M28 40c-2-6-6-10-12-12M35 33c2-6 6-10 12-12"
				opacity=".65"
				stroke="var(--brand-offwhite)"
				strokeLinecap="round"
				strokeWidth="1.5"
			/>
		</svg>
	);
}
