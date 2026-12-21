from kitconcept.intranet.utils.get_person import get_current_user_person


def _currentUser(context, row):
    """Return the current user's value for the queried field.

    Looks up the Person object for the current user and reads
    the value of row.index (e.g. organisational_unit_reference,
    location_reference) from the catalog brain metadata.
    """
    person = get_current_user_person()
    if person is None:
        return {}
    values = getattr(person, row.index, None)
    if not values:
        return {}
    return {row.index: {"query": list(values)}}


def _watchedByCurrentUser(context, row):
    """Content watched by the current user.

    Plone's own currentUser operation returns no user ID for anonymous users,
    and the catalog then ignores the criterion and returns everything. Match
    nothing instead.
    """
    from plone import api

    if api.user.is_anonymous():
        return {row.index: {"query": "__no_watcher__"}}
    return {row.index: {"query": api.user.get_current().getId()}}


def _inMyWorkspaces(context, row):
    """Content inside the workspaces created by the current user.

    A path operation: the querybuilder only adds the navigation root path when
    no path criterion is given. Anonymous users and users without workspaces
    match nothing instead of everything.
    """
    from plone import api

    no_match = {row.index: {"query": ["/__no_workspace__"]}}
    if api.user.is_anonymous():
        return no_match
    brains = api.content.find(
        portal_type="Workspace", Creator=api.user.get_current().getId()
    )
    if not brains:
        return no_match
    return {row.index: {"query": [brain.getPath() for brain in brains]}}
