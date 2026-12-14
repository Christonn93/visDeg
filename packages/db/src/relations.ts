import { defineRelations } from "drizzle-orm";

import {
	account,
	authRelations,
	event,
	post,
	session,
	socialPost,
	story,
	user,
	verification,
} from "./schema";

// defineRelations vil ha alle tabellene samlet i ett objekt, derfor settes de
// opp eksplisitt her i stedet for å spres fra en samlefil.
export const relations = {
	...defineRelations({
		user,
		session,
		account,
		verification,
		post,
		story,
		socialPost,
		event,
	}),
	...authRelations,
};
