"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@visDeg/ui/components/button";
import { DatabaseZap } from "lucide-react";
import { toast } from "sonner";

import { useTRPC } from "@/utils/trpc";

/**
 * Vises på /admin når en eller flere tabeller er tomme. Legger inn
 * eksempelinnhold slik at siden kan vises fram før redaktøren har skrevet alt.
 * Rører aldri eksisterende rader.
 */
export function SeedCard() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();

	const { data: status } = useQuery(trpc.adminSeed.status.queryOptions());
	const run = useMutation(
		trpc.adminSeed.run.mutationOptions({
			onSuccess: async (created) => {
				await queryClient.invalidateQueries();
				toast.success(
					`La inn ${created.posts} innlegg, ${created.stories} historier og ${created.events} arrangementer`
				);
			},
			onError: (error) => toast.error(error.message),
		})
	);

	if (!status?.hasAnyEmpty) {
		return null;
	}

	const missing = [
		status.emptyPosts ? "innlegg" : null,
		status.emptyStories ? "kundehistorier" : null,
		status.emptyEvents ? "arrangementer" : null,
	].filter(Boolean);

	return (
		<section className="mt-8 rounded-2xl border border-secondary/50 bg-secondary/10 p-6">
			<div className="flex items-start gap-3">
				<DatabaseZap
					aria-hidden="true"
					className="mt-0.5 h-6 w-6 text-primary"
				/>
				<div>
					<h2 className="font-bold font-display text-heading text-lg">
						Siden mangler innhold
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Det er ingenting i {missing.join(", ")}. Du kan legge inn
						eksempelinnhold nå, og redigere eller slette det etterpå.
						Eksisterende innhold blir ikke rørt.
					</p>
					<Button
						className="mt-4"
						disabled={run.isPending}
						onClick={() => {
							if (
								window.confirm(
									"Legge inn eksempelinnhold i de tomme tabellene?"
								)
							) {
								run.mutate();
							}
						}}
						size="lg"
					>
						{run.isPending ? "Legger inn …" : "Legg inn eksempelinnhold"}
					</Button>
				</div>
			</div>
		</section>
	);
}
