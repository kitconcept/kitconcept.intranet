"""Random history ids instead of portal_uidgenerator's counter (#893)."""

from kitconcept.intranet import patches
from plone import api
from Products.CMFUid.UniqueIdGeneratorTool import UniqueIdGeneratorTool
from ZODB.POSException import ConflictError

import pytest
import transaction


@pytest.fixture
def random_ids(monkeypatch):
    """The patch for one test; monkeypatch puts the counter back afterwards."""
    monkeypatch.setattr(UniqueIdGeneratorTool, "__call__", patches.random_history_id)


@pytest.fixture
def counter_ids(monkeypatch):
    """CMFUid's counter, as without the patch."""
    monkeypatch.setattr(UniqueIdGeneratorTool, "__call__", patches.counter_history_id)


class TestRandomHistoryId:
    def test_in_range(self):
        ids = [patches.random_history_id(None) for _ in range(1000)]
        assert all(isinstance(value, int) for value in ids)
        assert all(1 <= value < patches.HISTORY_ID_BOUND for value in ids)

    def test_distinct(self):
        ids = {patches.random_history_id(None) for _ in range(10000)}
        assert len(ids) == 10000


class TestApplyPatches:
    def test_applied(self):
        assert UniqueIdGeneratorTool.__call__ is patches.random_history_id
        assert patches.counter_history_id.__module__ == (
            "Products.CMFUid.UniqueIdGeneratorTool"
        )

    def test_applied_once(self):
        patches.apply_uid_generator_patch()
        assert UniqueIdGeneratorTool.__call__ is patches.random_history_id
        assert patches.counter_history_id is not patches.random_history_id


class TestGeneratorTool:
    def test_counter_writes_the_tool(self, portal, counter_ids):
        tool = portal.portal_uidgenerator
        transaction.savepoint()
        first = tool()
        assert tool() == first + 1
        assert tool._p_changed

    def test_random_id_writes_nothing(self, portal, random_ids):
        tool = portal.portal_uidgenerator
        counter = tool._uid_counter
        transaction.savepoint()
        assert tool() != tool()
        assert tool._uid_counter == counter
        assert not tool._p_changed


class TestVersioning:
    def test_versioned_content_gets_a_random_history_id(self, portal, random_ids):
        counter = portal.portal_uidgenerator._uid_counter
        with api.env.adopt_roles(["Manager"]):
            document = api.content.create(
                container=portal, type="Document", id="doc", title="First"
            )
            # Creating it saved version 0, which took the history id.
            repository = api.portal.get_tool("portal_repository")
            document.title = "Second"
            repository.save(document, comment="second")

        history_id = api.portal.get_tool("portal_historyidhandler").queryUid(document)
        assert 1 <= history_id < patches.HISTORY_ID_BOUND
        assert portal.portal_uidgenerator._uid_counter == counter

        history = repository.getHistoryMetadata(document)
        assert history.getLength(countPurged=False) == 2
        assert repository.retrieve(document, 0).object.title == "First"

        catalog = api.portal.get_tool("portal_catalog")
        assert [brain.getObject() for brain in catalog(cmf_uid=history_id)] == [
            document
        ]


class TestConcurrency:
    """Two transactions take a history id at the same time."""

    @pytest.fixture
    def connections(self, functional_portal):
        db = functional_portal._p_jar.db()
        path = functional_portal.getPhysicalPath()[1:]
        opened = []

        def tool():
            manager = transaction.TransactionManager()
            connection = db.open(transaction_manager=manager)
            opened.append(connection)
            site = connection.root()["Application"]
            for name in path:
                site = site[name]
            return manager, site.portal_uidgenerator

        yield tool
        for connection in opened:
            connection.transaction_manager.abort()
            connection.close()

    def _take_ids(self, connections):
        first_manager, first_tool = connections()
        second_manager, second_tool = connections()
        ids = (first_tool(), second_tool())
        first_manager.commit()
        return ids, second_manager

    def test_counter_conflicts(self, connections, counter_ids):
        (first, second), second_manager = self._take_ids(connections)
        assert first == second
        with pytest.raises(ConflictError):
            second_manager.commit()

    def test_random_ids_do_not_conflict(self, connections, random_ids):
        (first, second), second_manager = self._take_ids(connections)
        assert first != second
        second_manager.commit()
