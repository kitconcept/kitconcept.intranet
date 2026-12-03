"""Upgrade to 20261203001: catalog column with the newest change note."""

from kitconcept.intranet.utils.batch_process import BatchProcess
from plone.app.versioningbehavior.behaviors import IVersioningSupport
from Products.GenericSetup.tool import SetupTool

import transaction


def index_last_change_note(context: SetupTool) -> None:
    """Fill the new ``last_change_note`` column of versioned content.

    A new catalog column is empty until an item is reindexed. Reindex only
    a cheap index, with its metadata.

    :param context: The ``portal_setup`` tool.
    """
    # Keep the column added by the catalog import step, the batches start
    # new transactions
    transaction.commit()

    def reindex_metadata(obj):
        obj.reindexObject(idxs=["getId"], update_metadata=True)

    BatchProcess(
        "Index the change note of versioned content",
        BatchProcess.collect_via_catalog(
            object_provides=IVersioningSupport.__identifier__
        ),
        reindex_metadata,
    ).run()
