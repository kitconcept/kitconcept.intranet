"""Notifications for Content Lifecycle Management (CLM) and content review."""

from collective.person.behaviors.user import IPloneUser
from datetime import date
from kitconcept.intranet.notifications import clm
from kitconcept.intranet.notifications import storage
from kitconcept.intranet.utils.review_due_notifier import nofity_reviewer
from kitconcept.intranet.utils.review_due_notifier import review_recipients
from plone import api
from plone.app.testing.interfaces import SITE_OWNER_NAME

import pytest
import transaction


CONTENT_REVIEW = "kitconcept.intranet.enable_content_review"


def _notifications(session):
    response = session.get("/@notifications")
    assert response.status_code == 200, response.text
    return response.json()["items"]


def _person(portal, person_id, username=None):
    person = api.content.create(portal, "Person", id=person_id, title=person_id)
    IPloneUser(person).username = username
    return person.UID()


@pytest.fixture()
def sent_mails(monkeypatch):
    """Record emails instead of sending them."""
    mails = []
    monkeypatch.setattr(api.portal, "send_email", lambda **kwargs: mails.append(kwargs))
    return mails


@pytest.fixture()
def people(portal):
    """Person items: ``author-person`` and ``editor-person`` with a login."""
    transaction.begin()
    with api.env.adopt_user(SITE_OWNER_NAME):
        uids = {
            "author": _person(portal, "author-person", "author"),
            "editor": _person(portal, "editor-person", "editor"),
            "nologin": _person(portal, "nologin-person"),
        }
        api.portal.set_registry_record(CONTENT_REVIEW, True)
    transaction.commit()
    return uids


def _set(obj, **values):
    transaction.begin()
    with api.env.adopt_user(SITE_OWNER_NAME):
        for name, value in values.items():
            setattr(obj, name, value)
        obj.reindexObject()
    transaction.commit()


class TestCLMRecipients:
    def test_person_without_login_is_skipped(self, portal, people):
        assert clm.person_userid(people["editor"]) == "editor"
        assert clm.person_userid(people["nologin"]) is None
        assert clm.person_userid("no-such-uid") is None

    def test_content_owner_is_inherited(self, portal, people):
        transaction.begin()
        with api.env.adopt_user(SITE_OWNER_NAME):
            folder = api.content.create(portal, "Document", id="section")
            child = api.content.create(folder, "Document", id="child")
            folder.responsible_person = people["editor"]
        transaction.commit()
        assert clm.content_owner_userid(child) == "editor"


class TestReviewDue:
    def _due_today(self, obj, **values):
        _set(obj, review_due_date=date.today(), **values)

    def test_order_reviewer_owner_authors_creator(self, portal, people):
        doc = portal["doc1"]
        ids = lambda: [user.getId() for user in review_recipients(doc)]
        # Creator as the last resort.
        assert ids() == ["author"]
        _set(doc, authors=[people["editor"]])
        assert ids() == ["editor"]
        _set(doc, responsible_person=people["author"])
        assert ids() == ["author"]
        _set(doc, review_assignee="editor")
        assert ids() == ["editor"]

    def test_owner_without_login_falls_back(self, portal, people):
        doc = portal["doc1"]
        _set(doc, responsible_person=people["nologin"], authors=[people["editor"]])
        assert [user.getId() for user in review_recipients(doc)] == ["editor"]

    def test_job_notifies_without_actor(
        self, portal, people, author_session, sent_mails
    ):
        self._due_today(portal["doc1"])
        transaction.begin()
        with api.env.adopt_roles(["Manager"]):
            nofity_reviewer(portal)
        transaction.commit()
        assert [mail["recipient"] for mail in sent_mails] == ["author@example.org"]
        items = _notifications(author_session)
        assert [item["type"] for item in items] == ["review_due"]
        assert items[0]["actor"] is None

    def test_reminder_email_offers_no_changes_requested(
        self, portal, people, sent_mails
    ):
        self._due_today(portal["doc1"])
        transaction.begin()
        with api.env.adopt_roles(["Manager"]):
            nofity_reviewer(portal)
        transaction.abort()
        assert "changes required" not in sent_mails[0]["body"]

    def test_nothing_when_content_review_is_off(
        self, portal, people, author_session, sent_mails
    ):
        self._due_today(portal["doc1"])
        transaction.begin()
        api.portal.set_registry_record(CONTENT_REVIEW, False)
        nofity_reviewer(portal)
        transaction.commit()
        assert sent_mails == []
        assert _notifications(author_session) == []


class TestReviewDelegated:
    def test_delegate_notifies_new_reviewer(
        self, portal, people, author_session, editor_session
    ):
        response = author_session.post(
            "/doc1/@review/delegate", json={"assignee": "editor"}
        )
        assert response.status_code == 200, response.text
        items = _notifications(editor_session)
        assert [item["type"] for item in items] == ["review_delegated"]
        assert items[0]["actor"]["id"] == "author"

    def test_delegate_to_self_notifies_nobody(self, portal, people, author_session):
        author_session.post("/doc1/@review/delegate", json={"assignee": "author"})
        assert _notifications(author_session) == []

    def test_nothing_when_content_review_is_off(
        self, portal, people, author_session, editor_session
    ):
        transaction.begin()
        api.portal.set_registry_record(CONTENT_REVIEW, False)
        transaction.commit()
        author_session.post("/doc1/@review/delegate", json={"assignee": "editor"})
        assert _notifications(editor_session) == []


class TestFeedback:
    @pytest.fixture(autouse=True)
    def _feedback_settings(self, portal, people):
        transaction.begin()
        api.portal.set_registry_record("plone.email_from_address", "site@example.org")
        api.portal.set_registry_record(
            "kitconcept.intranet.default_feedback_email", "feedback@example.org"
        )
        with api.env.adopt_user(SITE_OWNER_NAME):
            # Anonymous visitors send feedback on published content, and
            # the form looks up the "Feedback to" Person as the visitor.
            api.content.transition(portal["doc1"], "publish")
            api.content.transition(portal["editor-person"], "publish")
            api.content.transition(portal["author-person"], "publish")
            api.content.transition(portal["nologin-person"], "publish")
            portal["editor-person"].contact_email = "editor-person@example.org"
            portal["author-person"].contact_email = "author-person@example.org"
            portal["nologin-person"].contact_email = "nologin@example.org"
        transaction.commit()
        _set(portal["doc1"], feedback_person=people["editor"])

    def _send(self, session):
        return session.post(
            "/doc1/@contact-form-feedback",
            json={"email": "visitor@example.org", "feedback": "Secret text"},
        )

    def test_anonymous_feedback(self, anon_request, editor_session, sent_mails):
        assert self._send(anon_request).status_code == 204
        items = _notifications(editor_session)
        assert [item["type"] for item in items] == ["feedback"]
        assert items[0]["actor"] is None
        # The message stays in the email.
        assert "Secret text" not in str(items[0])

    def test_logged_in_feedback_names_the_sender(
        self, author_session, editor_session, sent_mails
    ):
        assert self._send(author_session).status_code == 204
        items = _notifications(editor_session)
        assert items[0]["actor"]["id"] == "author"

    @staticmethod
    def _feedback(session):
        """Feedback entries only: the author also hears about the publishing."""
        return [item for item in _notifications(session) if item["type"] == "feedback"]

    def _feedback_mail(self, sent_mails):
        return next(m for m in sent_mails if m["recipient"] != "visitor@example.org")

    def test_notification_follows_the_email_fallback(
        self, portal, people, anon_request, author_session, editor_session, sent_mails
    ):
        # "Feedback to" has a login but no address: the email goes to the
        # Content Owner, and so does the notification.
        _set(portal["editor-person"], contact_email=None)
        _set(portal["doc1"], responsible_person=people["author"])
        assert self._send(anon_request).status_code == 204
        assert self._feedback_mail(sent_mails)["recipient"] == (
            "author-person@example.org"
        )
        assert len(self._feedback(author_session)) == 1
        assert self._feedback(editor_session) == []

    def test_feedback_to_without_login_notifies_nobody(
        self, portal, people, anon_request, author_session, sent_mails
    ):
        _set(
            portal["doc1"],
            feedback_person=people["nologin"],
            responsible_person=people["author"],
        )
        assert self._send(anon_request).status_code == 204
        assert self._feedback_mail(sent_mails)["recipient"] == "nologin@example.org"
        assert self._feedback(author_session) == []

    def test_default_address_notifies_nobody(
        self, portal, anon_request, editor_session, sent_mails
    ):
        _set(portal["editor-person"], contact_email=None)
        assert self._send(anon_request).status_code == 204
        assert self._feedback_mail(sent_mails)["recipient"] == "feedback@example.org"
        assert self._feedback(editor_session) == []


class TestRecipientsSeeChanges:
    """Recipients who don't author the item get its new title and URL."""

    @pytest.fixture(autouse=True)
    def _delegated(self, portal, people, author_session, editor_session):
        response = author_session.post(
            "/doc1/@review/delegate", json={"assignee": "editor"}
        )
        assert response.status_code == 200, response.text
        self.etag = editor_session.get("/@notifications").headers["ETag"]

    def _poll(self, session):
        return session.get("/@notifications", headers={"If-None-Match": self.etag})

    def test_edit(self, author_session, editor_session):
        author_session.patch("/doc1", json={"title": "Doc One"})
        response = self._poll(editor_session)
        assert response.status_code == 200
        assert response.json()["items"][0]["title"] == "Doc One"

    def test_rename(self, portal, editor_session):
        transaction.begin()
        with api.env.adopt_user(SITE_OWNER_NAME):
            api.content.rename(obj=portal["doc1"], new_id="doc-renamed")
        transaction.commit()
        response = self._poll(editor_session)
        assert response.status_code == 200
        assert response.json()["items"][0]["@id"].endswith("/doc-renamed")

    def test_delete_forgets_the_item(self, portal, editor_session):
        uid = portal["doc1"].UID()
        transaction.begin()
        with api.env.adopt_user(SITE_OWNER_NAME):
            api.content.delete(obj=portal["doc1"], check_linkintegrity=False)
        transaction.commit()
        assert self._poll(editor_session).status_code == 200
        assert uid not in storage._root()["recipients"]
