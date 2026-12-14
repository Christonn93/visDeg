export type {
	MailClient,
	MailClientConfig,
	SendMailOptions,
} from "./client";
export { createMailClient } from "./client";
export type { ContactConfirmationProps } from "./emails/contact-confirmation";
export {
	ContactConfirmationEmail,
	contactConfirmationText,
} from "./emails/contact-confirmation";
export type { ContactNotificationProps } from "./emails/contact-notification";
export {
	ContactNotificationEmail,
	contactNotificationText,
} from "./emails/contact-notification";
export type { TestimonialNotificationProps } from "./emails/testimonial-notification";
export {
	TestimonialNotificationEmail,
	testimonialNotificationText,
} from "./emails/testimonial-notification";
