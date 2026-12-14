import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	redirect,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { AppRouter } from "@visDeg/api/routers/index";
import { Toaster } from "@visDeg/ui/components/sonner";
import { Analytics } from "@/components/analytics";
import { ConsentBanner } from "@/components/consent/consent-banner";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { findRedirect, normalizePath } from "@/data/redirects";
import { DEFAULT_DESCRIPTION, OG_IMAGE, SITE_NAME } from "@/lib/seo";
import { CONSENT_REQUIRED } from "@/lib/tracking";
import appCss from "../index.css?url";

export interface RouterAppContext {
	queryClient: QueryClient;
	trpc: TRPCOptionsProxy<AppRouter>;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
	/**
	 * 301 fra gamle WordPress-URL-er. Ligger på rotnivå slik at det gjelder alle
	 * sider, og koster bare et Map-oppslag per navigasjon.
	 */
	beforeLoad: ({ location }) => {
		const rule = findRedirect(location.pathname);
		if (rule && normalizePath(location.pathname) !== normalizePath(rule.to)) {
			throw redirect({
				to: rule.to,
				hash: rule.hash,
				statusCode: 301,
				replace: true,
			});
		}
	},
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{ name: "theme-color", content: "#F8F7FC" },
			// Standardverdier. Hver rute overstyrer tittel og beskrivelse.
			{ title: `${SITE_NAME} – Din markedsføringsmakker i Sandefjord` },
			{ name: "description", content: DEFAULT_DESCRIPTION },
			{ property: "og:site_name", content: SITE_NAME },
			{ property: "og:image", content: OG_IMAGE.url },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", type: "image/svg+xml", href: "/symbol.svg" },
			{ rel: "apple-touch-icon", href: "/symbol.svg" },
		],
	}),

	component: RootDocument,
});

function RootDocument() {
	return (
		<html lang="nb">
			<head>
				<HeadContent />
			</head>
			<body className="flex min-h-screen flex-col">
				<a
					className="sr-only rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100]"
					href="#main"
				>
					Hopp til innhold
				</a>
				<Header />
				<main className="flex flex-1 flex-col" id="main" tabIndex={-1}>
					<Outlet />
				</main>
				<Footer />
				<Analytics />
				<ConsentBanner visible={CONSENT_REQUIRED} />
				<Toaster richColors theme="light" />
				<TanStackRouterDevtools position="bottom-left" />
				<ReactQueryDevtools buttonPosition="bottom-right" position="bottom" />
				<Scripts />
			</body>
		</html>
	);
}
