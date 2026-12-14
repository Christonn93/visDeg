import { createFileRoute } from "@tanstack/react-router";

import { EventForm } from "@/components/admin/event-form";
import { requireAdminSession } from "@/utils/admin-guard";

export const Route = createFileRoute("/admin/arrangementer_/ny")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: NewEventPage,
});

function NewEventPage() {
	return (
		<div className="mx-auto max-w-3xl px-5 py-16">
			<h1 className="font-bold font-display text-3xl text-heading">
				Nytt arrangement
			</h1>
			<p className="mt-1 text-muted-foreground text-sm">
				Lagre som utkast først, publiser når teksten er klar.
			</p>
			<EventForm mode="create" />
		</div>
	);
}
