import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
	"inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground shadow hover:bg-primary/90",
				destructive:
					"bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
				outline:
					"border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
				secondary:
					"bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
				ghost: "hover:bg-accent hover:text-accent-foreground",
				plum: "bg-primary font-semibold text-primary-foreground shadow-glow-plum transition-all hover:-translate-y-0.5 hover:bg-primary/90",
				turquoise:
					"bg-secondary font-semibold text-secondary-foreground shadow-glow-turquoise transition-all hover:-translate-y-0.5 hover:bg-secondary/90",
				ghostline:
					"border border-border bg-transparent text-foreground transition-all hover:border-primary hover:text-primary",
				link: "text-primary underline-offset-4 hover:underline",
			},
			size: {
				default: "h-9 px-4 py-2",
				sm: "h-8 rounded-md px-3 text-xs",
				lg: "h-12 rounded-lg px-7 text-base",
				icon: "h-9 w-9",
				"icon-xs": "h-6 w-6",
				"icon-sm": "h-8 w-8",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	}
);

function Button({
	className,
	variant = "default",
	size = "default",
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			className={cn(buttonVariants({ variant, size, className }))}
			data-slot="button"
			{...props}
		/>
	);
}

/**
 * Klassenavn for en lenke som skal se ut som en knapp. Bruk denne i stedet for
 * `<Button render={<Link/>}>`: en navigasjonslenke skal beholde lenkesemantikk,
 * ikke `role="button"`.
 */
function buttonClass(props: Parameters<typeof buttonVariants>[0] = {}) {
	return cn(buttonVariants(props));
}

export { Button, buttonClass, buttonVariants };
