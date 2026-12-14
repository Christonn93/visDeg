import { render } from "@react-email/render";

import {
	ContactConfirmationEmail,
	ContactNotificationEmail,
	contactConfirmationText,
	contactNotificationText,
} from "../src/index";

const notification = ContactNotificationEmail({
	name: "Kari Nordmann",
	email: "kari@eksempel.no",
	phone: "+47 900 00 000",
	subject: "Hjelp med Instagram",
	message: "Hei!\n\nJeg trenger hjelp med innhold til Instagram.\n\nMvh Kari",
	receivedAt: "11. desember 2026 kl. 12:04",
	replyHref: "mailto:kari@eksempel.no?subject=Re%3A%20Hjelp%20med%20Instagram",
});

const confirmation = ContactConfirmationEmail({
	name: "Kari Nordmann",
	subject: "Hjelp med Instagram",
	message: "Hei!\n\nJeg trenger hjelp med innhold til Instagram.",
	replyToEmail: "post@visdeg.no",
});

const notificationHtml = await render(notification);
const confirmationHtml = await render(confirmation);

let failures = 0;
function check(name: string, condition: boolean) {
	if (condition) {
		console.log(`ok   ${name}`);
	} else {
		failures += 1;
		console.error(`FAIL ${name}`);
	}
}

for (const [label, html] of [
	["notification", notificationHtml],
	["confirmation", confirmationHtml],
] as const) {
	check(`${label}: has doctype`, html.trimStart().startsWith("<!DOCTYPE html"));
	check(`${label}: norwegian lang`, html.includes('lang="nb"'));
	check(`${label}: brand plum`, html.toLowerCase().includes("#431b50"));
	check(`${label}: brand turquoise`, html.toLowerCase().includes("#00acb8"));
	check(`${label}: wordmark`, html.includes("vis"));
}

check("notification: sender name", notificationHtml.includes("Kari Nordmann"));
check(
	"notification: subject",
	notificationHtml.includes("Hjelp med Instagram")
);
check("notification: phone", notificationHtml.includes("+47 900 00 000"));
check(
	"notification: preserves line breaks",
	notificationHtml.includes("white-space:pre-wrap") ||
		notificationHtml.includes("white-space: pre-wrap")
);
check(
	"confirmation: greets by name",
	confirmationHtml.includes("Takk for meldingen,") &&
		confirmationHtml.includes("Kari Nordmann")
);

const notificationText = contactNotificationText({
	name: "Kari",
	email: "kari@eksempel.no",
	phone: null,
	subject: "Test",
	message: "Melding",
	receivedAt: "11. desember 2026 kl. 12:04",
});
check("text version omits empty phone", !notificationText.includes("Telefon"));
check("text version has message", notificationText.includes("Melding"));

const confirmationText = contactConfirmationText({
	name: "Kari",
	subject: "Test",
	message: "Melding",
	replyToEmail: "post@visdeg.no",
});
check(
	"confirmation text mentions reply address",
	confirmationText.includes("post@visdeg.no")
);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
