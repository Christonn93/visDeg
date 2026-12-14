import { Link } from "@tanstack/react-router";
import logoLight from "@/assets/brand/logo.svg";
import logoDark from "@/assets/brand/logo-dark.svg";

interface LogoProps {
	className?: string;
	variant?: "light" | "dark";
}

export function Logo({ variant = "light", className }: LogoProps) {
	return (
		<Link
			aria-label="VisDEG.no – til forsiden"
			className="inline-flex shrink-0 items-center"
			to="/"
		>
			<img
				alt=""
				className={`h-12 w-auto sm:h-14 ${className ?? ""}`}
				height={331}
				src={variant === "dark" ? logoDark : logoLight}
				width={663}
			/>
		</Link>
	);
}
