import { createFileRoute } from "@tanstack/react-router";

import { PostForm } from "@/components/admin/post-form";
import { requireAdminSession } from "@/utils/admin-guard";

export const Route = createFileRoute("/admin/aktuelt_/ny")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: NewPostPage,
});

function NewPostPage() {
	return (
		<div className="mx-auto max-w-3xl px-5 py-16">
			<a
				className="font-semibold text-muted-foreground text-sm hover:text-primary"
				href="/admin/aktuelt"
			>
				← Aktuelt
			</a>
			<h1 className="mt-2 font-bold font-display text-3xl text-heading">
				Nytt innlegg
			</h1>
			<p className="mt-1 text-muted-foreground text-sm">
				Lagre som utkast, publiser når teksten er klar.
			</p>
			<PostForm mode="create" />
		</div>
	);
}
