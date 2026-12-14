/**
 * Teksten vises på /admin når en innlogget bruker mangler redaktørrettigheter.
 * Tilgangen styres av ADMIN_EMAILS i serverens miljøvariabler.
 */
export function getAdminEmailsHint(): string {
	return "Tilgang til arrangementer styres av ADMIN_EMAILS i serverens miljøvariabler. Er du innlogget, men får «Krever administratortilgang», må e-postadressen din legges til der – og tjenesten deployes på nytt.";
}
