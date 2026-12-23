from AccessControl import getSecurityManager
from plone.restapi.interfaces import IExpandableElement
from Products.CMFCore.permissions import ModifyPortalContent
from zope.component import adapter
from zope.interface import Interface
from zope.interface import implementer


@implementer(IExpandableElement)
@adapter(Interface, Interface)
class LockingExpander:
    """Check the permission required by DELETE @lock even when Edit is hidden."""

    def __init__(self, context, request):
        self.context = context

    def __call__(self, expand=False):
        if not expand:
            return {}
        return {
            "locking": {
                "can_unlock": bool(
                    getSecurityManager().checkPermission(
                        ModifyPortalContent, self.context
                    )
                )
            }
        }
