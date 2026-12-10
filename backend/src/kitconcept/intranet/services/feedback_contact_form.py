from datetime import datetime
from email.message import EmailMessage
from email.utils import formataddr
from kitconcept.intranet import _
from kitconcept.intranet.notifications.clm import person_userid
from kitconcept.intranet.notifications.subscribers import notify_users
from plone import api
from plone.protect.interfaces import IDisableCSRFProtection
from plone.restapi.deserializer import json_body
from plone.restapi.interfaces import IExpandableElement
from plone.restapi.services import Service
from zExceptions import BadRequest
from zope.component import getMultiAdapter
from zope.i18n import translate
from zope.interface import alsoProvides

import logging


FEEDBACK_EMAIL_EN = (
    "Dear Intranet Editors and Page Owners,\n"
    "\n"
    "We have received new feedback on the intranet that requires your "
    "attention and, where appropriate, action. The person who submitted "
    "the feedback has already received an automatic confirmation of receipt "
    "via email. The following data were sent to us:\n"
    "\n"
    "**************************************************************************\n"
    "\n"
    "Date: {date}\n"
    "Content title: {title}\n"
    "URL: {url}\n"
    "\n"
    "**Feedback:**\n"
    "{feedback}\n"
    "\n"
    "**Metadata:**\n"
    "User-Agent: {user_agent}\n"
    "Window size: {window_width}px * {window_height}px\n"
    "\n"
    "**Contact details:**\n"
    "Name: {name}\n"
    "Email: {reporter_email}\n"
    "\n"
    "************************************************************"
    "***********************\n"
    "\n"
    "Thank you for your attention.\n"
    "\n"
    "Kind regards,\n"
    "The intranet team\n"
)

FEEDBACK_EMAIL_DE = (
    "Liebe Redakteur:innen,\n"
    "liebe Seitenverantwortliche,\n"
    "\n"
    "ein neues Feedback zum Intranet ist eingegangen und erfordert Ihre "
    "Prüfung sowie gegebenenfalls eine Bearbeitung. Der/die Einreicher:in "
    "hat bereits eine  automatische Eingangsbestätigung via E-Mail erhalten. "
    "Folgende Daten wurden uns übermittelt:\n"
    "\n"
    "**************************************************************************\n"
    "\n"
    "Datum: {date}\n"
    "Titel des Inhalts: {title}\n"
    "URL: {url}\n"
    "\n"
    "**Feedback:**\n"
    "{feedback}\n"
    "\n"
    "**Metadaten:**\n"
    "User-Agent: {user_agent}\n"
    "Window size: {window_width}px * {window_height}px\n"
    "\n"
    "**Kontaktdaten:**\n"
    "Name (optional): {name}\n"
    "E-Mail: {reporter_email}\n"
    "\n"
    "************************************************************"
    "***********************\n"
    "\n"
    "Vielen Dank für Ihre Unterstützung!\n"
    "\n"
    "Viele Grüße\n"
    "Ihr Intranet-Team\n"
)

CONFIRMATION_EMAIL_EN = (
    "Hello {name},\n"
    "\n"
    "Thank you for your feedback on {title} on the intranet. We value your "
    "feedback as it helps us to further improve the intranet.\n"
    "\n"
    "What happens next?\n"
    "\n"
    "Your feedback has been successfully recorded in our system. It will be "
    "carefully reviewed by the intranet editors responsible and processed as "
    "quickly as possible. If we have any questions about your feedback, we "
    "will email you directly.\n"
    "\n"
    "If you have any technical questions, please contact {system_email}.\n"
    "\n"
    "Kind regards,\n"
    "The intranet team\n"
    "\n"
    "*****************************************************\n"
    "\n"
    "You provided us with the following feedback:\n"
    "{feedback}\n"
)

CONFIRMATION_EMAIL_DE = (
    "Hallo {name},\n"
    "\n"
    "vielen Dank für Ihr Feedback zu {title} in unserem Intranet. Ihre "
    "Rückmeldung ist für uns wertvoll, da sie uns dabei unterstützt, das "
    "Intranet weiter zu verbessern.\n"
    "\n"
    "Wie geht es jetzt weiter?\n"
    "\n"
    "Ihr Feedback wurde erfolgreich in unser System aufgenommen. Es wird von "
    "den zuständigen Intranet-Redakteur:innen sorgfältig geprüft und möglichst "
    "schnell bearbeitet. Sollten wir Rückfragen zu Ihrem Feedback haben, "
    "setzen wir uns direkt per E-Mail mit Ihnen in Verbindung.\n"
    "\n"
    "Für technische Fragen wenden Sie sich gerne an {system_email}.\n"
    "\n"
    "Mit freundlichen Grüßen\n"
    "Ihr Intranet-Team\n"
    "\n"
    "*****************************************************\n"
    "\n"
    "Das haben Sie uns als Feedback eingereicht:\n"
    "{feedback}\n"
)

logger = logging.getLogger("kitconcept.intranet")


class FeedbackPostContactForm(Service):
    """Submit the contact form and send an email depending of the category."""

    def reply(self):
        """Send an email to the responsible person and the person who
        submitted the feedback."""
        alsoProvides(self.request, IDisableCSRFProtection)
        parent_object = self.context
        cc_email = api.portal.get_registry_record(
            "kitconcept.intranet.feedback_cc_email"
        )
        default_email = api.portal.get_registry_record(
            "kitconcept.intranet.default_feedback_email"
        )
        data = json_body(self.request)
        expander = getMultiAdapter(
            (parent_object, self.request),
            IExpandableElement,
            name="clm",
        )
        expanded_data = expander(expand=True)
        responsible_person_uuid = (
            expanded_data
            .get("clm", {})
            .get("responsible_person", {})
            .get("value", "no-person")
        )
        feedback_person_uuid = parent_object.feedback_person
        feedback_member = (
            api.content.get(UID=feedback_person_uuid) if feedback_person_uuid else None
        )
        responsible_member = (
            api.content.get(UID=responsible_person_uuid)
            if responsible_person_uuid
            else None
        )
        # The Person whose address gets the email also gets the notification.
        recipient_person = next(
            (
                member
                for member in (feedback_member, responsible_member)
                if getattr(member, "contact_email", None)
            ),
            None,
        )
        feedback_recipient_email = (
            recipient_person.contact_email if recipient_person else default_email
        )
        data["feedback_recipient_email"] = feedback_recipient_email
        data["cc_email"] = cc_email
        validated = self._validate(data, parent_object)
        self._send_feedback_email(validated)
        self._send_confirmation_email(validated)
        # Only "New feedback on …": the message itself stays in the email.
        try:
            recipient = (
                person_userid(recipient_person.UID()) if recipient_person else None
            )
        except Exception:
            # The emails are sent: a notification must not fail the request.
            logger.exception("Could not find who gets the feedback notification")
            recipient = None
        if recipient:
            notify_users(parent_object, [recipient], "feedback")
        return self.reply_no_content()

    def _translate(self, msg):
        return translate(msg, context=self.request)

    def _validate(self, data, parent_object):
        allowed_emails_domain = api.portal.get_registry_record(
            "kitconcept.intranet.allowed_email_domains"
        )
        reporter_email = data.get("email")
        name = data.get("name")
        feedback = data.get("feedback")
        feedback_recipient_email = data.get("feedback_recipient_email")

        if not feedback_recipient_email:
            raise BadRequest(
                self._translate(
                    _(
                        "No responsible person or default feedback email is "
                        "configured. Please contact the site administrator."
                    )
                )
            )

        if not feedback:
            raise BadRequest(self._translate(_("Please enter your feedback.")))

        if not reporter_email or (
            allowed_emails_domain
            and not any(
                reporter_email.endswith("@" + domain)
                for domain in allowed_emails_domain
            )
        ):
            raise BadRequest(
                self._translate(_("Please enter your organisational email address."))
            )

        return {
            "name": name or reporter_email,
            "reporter_email": reporter_email,
            "feedback": feedback,
            "cc_email": data.get("cc_email"),
            "date": datetime.now().strftime("%Y-%m-%d, %H:%M:%S"),
            "title": parent_object.title,
            "url": parent_object.absolute_url(),
            "feedback_recipient_email": data.get("feedback_recipient_email"),
            "system_email": api.portal.get_registry_record("plone.email_from_address"),
            "user_agent": data.get("user_agent"),
            "window_width": data.get("window_width"),
            "window_height": data.get("window_height"),
        }

    def _send_feedback_email(self, data):
        lang = api.portal.get_current_language()
        if lang == "en":
            body = FEEDBACK_EMAIL_EN.format(**data)
            from_name = f"{data['name']} via feedback contact form"
        else:
            body = FEEDBACK_EMAIL_DE.format(**data)
            from_name = f"{data['name']} über Kontaktformular"
        message = EmailMessage()
        message.set_content(body)
        message["Reply-To"] = data["reporter_email"]
        if data["cc_email"]:
            message["Cc"] = data["cc_email"]
        subject = self._translate(_("Intranet feedback form: {title}")).format(
            title=data["title"]
        )
        self._send_email(
            message,
            recipient=data["feedback_recipient_email"],
            sender=(from_name, data["system_email"]),
            subject=subject,
        )

    def _send_confirmation_email(self, data):
        lang = api.portal.get_current_language()
        if lang == "en":
            body = CONFIRMATION_EMAIL_EN.format(**data)
            from_name = f"{data['name']} via feedback contact form"
        else:
            body = CONFIRMATION_EMAIL_DE.format(**data)
            from_name = f"{data['name']} über Kontaktformular"
        message = EmailMessage()
        message.set_content(body)
        message["Reply-To"] = data["feedback_recipient_email"]
        subject = self._translate(
            _("Your feedback on our intranet content: {title}")
        ).format(title=data["title"])
        self._send_email(
            message,
            recipient=data["reporter_email"],
            sender=(from_name, data["system_email"]),
            subject=subject,
        )

    def _send_email(self, message, recipient, sender, subject):
        try:
            api.portal.send_email(
                recipient=recipient,
                sender=formataddr(sender),
                subject=subject,
                body=message.as_bytes(),
                immediate=True,
            )
        except Exception as e:
            if (
                isinstance(e, ValueError)
                and str(e) == "MailHost is not configured."
                and not api.portal.get_registry_record("plone.smtp_host")
            ):
                raise BadRequest(
                    self._translate(
                        _(
                            "No mail server has been configured. "
                            "Please contact your website administrator."
                        )
                    )
                ) from e
            logger.exception(f"Unable to send email: {e!s}")
            raise Exception(
                self._translate(
                    _(
                        "error_email",
                        default="Sorry, your feedback could not be delivered.",
                    )
                )
            ) from e
