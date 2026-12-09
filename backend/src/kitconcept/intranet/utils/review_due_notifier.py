from collections.abc import Iterator
from datetime import date
from kitconcept.intranet.notifications.clm import author_userids
from kitconcept.intranet.notifications.clm import content_owner_userid
from kitconcept.intranet.notifications.subscribers import notify_users
from plone import api

import logging


logger = logging.getLogger("kitconcept.intranet")


CONTENT_REVIEW_SETTING = "kitconcept.intranet.enable_content_review"


def review_recipients(obj) -> list:
    """The users to remind of the item's review.

    The reviewer; without one the Content Owner, inherited from the nearest
    parent; without one the CLM Authors; without any the creator. People
    whose Person item has no login are skipped.
    """
    candidates = (
        [obj.review_assignee],
        [content_owner_userid(obj)],
        author_userids(obj),
        [obj.Creator()],
    )
    for userids in candidates:
        users = [api.user.get(userid=userid) for userid in userids if userid]
        users = [user for user in users if user is not None]
        if users:
            return users
    return []


def _due_reviews(portal) -> Iterator[tuple]:
    """Each item due for review today with each user to remind of it."""
    brains = portal.portal_catalog.unrestrictedSearchResults(
        review_due_date=date.today()
    )
    for brain in brains:
        obj = brain.getObject()
        reviewers = review_recipients(obj)

        if not reviewers:
            logger.warning(
                f"Couldn't find user for {brain.getPath()}. No mail will be sent."
            )
            continue

        for reviewer in reviewers:
            yield obj, reviewer


def nofity_reviewer(portal):
    if not api.portal.get_registry_record(CONTENT_REVIEW_SETTING, default=False):
        logger.info("Content review is turned off. No reminders are sent.")
        return
    for obj, reviewer in _due_reviews(portal):
        owner_name = reviewer.getProperty("fullname") or reviewer.getUserName()
        last_updated = obj.modified().strftime("%Y-%m-%d")

        mail_subject = {
            "de": f"🔔 Erinnerung: Inhaltsprüfung fällig für „{obj.Title()}“",
            "en": f"🔔 Reminder: Content review due for “{obj.Title()}”",
        }
        mail_body = {
            "de": (
                f"Hallo {owner_name},\n\n"
                f"der Inhalt „{obj.Title()}“ ist zur Überprüfung fällig.\n"
                "Bitte prüfen Sie, ob die Informationen noch aktuell und "
                "korrekt sind.\n\n"
                f"Letzte Aktualisierung: {last_updated}\n"
                "Nächste Kontrolle (nach Prüfung): wird automatisch neu "
                "berechnet\n\n"
                "Sie können den Inhalt hier aufrufen:\n"
                f"👉 {obj.absolute_url()}\n\n"
                "Ihre Optionen:\n"
                "- ✅ Inhalt prüfen und als „geprüft“ markieren\n"
                "- 🕓 Nächste Kontrolle verschieben (z. B. in 3 oder 6 Monaten)\n"
                # Not offered while "Changes requested" has no action:
                # "- 📝 Inhalt als „Überarbeitung erforderlich“ markieren, "
                # "falls Änderungen notwendig sind\n"
                "\n"
                "Vielen Dank, dass Sie dafür sorgen, dass unsere "
                "Inhalte aktuell bleiben.\n\n"
                "Mit freundlichen Grüßen,\n"
                "Ihr Intranet-Team"
            ),
            "en": (
                f"Hello {owner_name},\n\n"
                f"The content item “{obj.Title()}” is due for review.\n"
                "Please check whether the information is still accurate and "
                "up to date.\n\n"
                f"Last updated: {last_updated}\n"
                "Next review date (after completion): will be recalculated "
                "automatically.\n\n"
                "You can open the content here:\n"
                f"👉 {obj.absolute_url()}\n\n"
                "Available actions:\n"
                "- ✅ Review the content and mark as reviewed\n"
                "- 🕓 Postpone next review (e.g., by 3 or 6 months)\n"
                # Not offered while "Changes requested" has no action:
                # "- 📝 Mark as “changes required” if updates are needed\n"
                "\n"
                "Thank you for keeping our content accurate and relevant.\n\n"
                "Kind regards,\n"
                "Your intranet team"
            ),
        }

        languages = api.portal.get_tool("portal_languages")
        lang = obj.language or languages.getDefaultLanguage()

        try:
            api.portal.send_email(
                recipient=reviewer.getProperty("email"),
                subject=mail_subject.get(lang, mail_subject.get("en")),
                body=mail_body.get(lang, mail_body.get("en")),
                immediate=True,
            )
        except Exception:
            # One failing mail must not stop the reminders for everybody else.
            logger.exception(
                f"Could not send the review reminder for {obj.absolute_url()} "
                f"to {reviewer.getId()}."
            )

        notify_users(obj, [reviewer.getId()], "review_due", system=True)
