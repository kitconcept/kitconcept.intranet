from plone import api
from plone.app.testing.interfaces import SITE_OWNER_NAME
from plone.locking.interfaces import ILockable
from plone.restapi.interfaces import IExpandableElement
from zope.component import getMultiAdapter


def test_locked_page_permissions(integration):
    portal = integration["portal"]
    with api.env.adopt_user(SITE_OWNER_NAME):
        page = api.content.create(portal, type="Document", id="locked", title="Locked")
        api.content.transition(page, transition="publish")
        api.user.create(email="reader@example.org", username="lock-reader")
        editor = api.user.create(email="editor@example.org", username="lock-editor")
        api.user.grant_roles(user=editor, roles=["Editor"], obj=page)
        ILockable(page).lock()

    for username, expected in (("lock-editor", True), ("lock-reader", False)):
        with api.env.adopt_user(username):
            assert ILockable(page).locked()
            expand = getMultiAdapter(
                (page, integration["request"]), IExpandableElement, name="locking"
            )
            assert expand(expand=True)["locking"]["can_unlock"] is expected
