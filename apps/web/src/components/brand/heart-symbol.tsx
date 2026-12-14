import symbol from "@/assets/brand/symbol.svg";

export function HeartSymbol({ className }: { className?: string }) {
	return (
		<img
			alt=""
			aria-hidden="true"
			className={className}
			height={903}
			src={symbol}
			width={1041}
		/>
	);
}
