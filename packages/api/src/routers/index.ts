import { publicProcedure, router } from "../index";
import { contactRouter } from "./contact";
import { adminContentRouter, contentRouter } from "./content";
import { adminEventRouter, eventRouter } from "./event";
import { adminSeedRouter, testimonialRouter } from "./testimonial";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => "OK"),
	contact: contactRouter,
	testimonial: testimonialRouter,
	adminSeed: adminSeedRouter,
	content: contentRouter,
	adminContent: adminContentRouter,
	event: eventRouter,
	adminEvent: adminEventRouter,
});
export type AppRouter = typeof appRouter;
