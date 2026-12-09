from DateTime import DateTime
from Missing import MV
from plone.app.contentlisting.catalog import CatalogContentListingObject


class CatalogContentListingObjectWithDateFallback(CatalogContentListingObject):
    """Fall back to cataloged timestamps when date metadata is empty."""

    def CreationDate(self, zone=None):
        return self._date_with_fallback(super().CreationDate(zone), "created")

    def EffectiveDate(self, zone=None):
        return self._date_with_fallback(super().EffectiveDate(zone), "effective")

    def ModificationDate(self, zone=None):
        return self._date_with_fallback(super().ModificationDate(zone), "modified")

    def _date_with_fallback(self, metadata, name):
        if metadata is not MV and metadata not in (None, "", "None"):
            return metadata
        value = getattr(self._brain, name, None)
        if isinstance(value, DateTime):
            return value
        return metadata
