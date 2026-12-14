import { ContactForm } from "../forms/contact.form";

export function ContactFormSection() {
	return (
		<section className="p-6 md:p-8">
			<div className="mb-6">
				<h2 className="font-bold text-2xl text-heading tracking-tight md:text-3xl">
					Send oss en melding
				</h2>
				<p className="mt-1 text-muted-foreground">
					Vi svarer så fort vi kan – ofte innen én virkedag.
				</p>
			</div>
			<ContactForm />
		</section>
	);
}
