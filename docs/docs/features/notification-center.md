---
myst:
  html_meta:
    description: "Notification center feature — a header bell, an overview page, and preferences that tell authors when colleagues like, edit, or change the state of their content."
    keywords: "notifications, notification center, bell, unread, likes, edits, workflow, preferences, MVP"
doc_type: feature
audience: user
status: draft
last_updated: 2026-12-08
---

# Notification Center

:::{admonition} Feature summary
:class: note

**Status:** MVP · **Audience:** all logged-in users ·
**Interim source of truth**—canonical spec will move to the intranet.
:::

## Summary

The notification center tells you what happened to your content while you were
away. A **bell in the header** shows how many notifications you haven't read, a
dropdown shows the latest ones, and the **`/notifications` page** lists all of
them. Each notification says **who** did **what** to **which item**, and **why**
you see it.

You're notified about activity on content you **author**:
{doc}`likes <likes-and-content-rating>`, edits, and workflow changes such as
publish or retract. You're also notified when a
{doc}`content review <content-review-reminders>` you're responsible for is due,
when someone delegates a review to you, and when someone sends feedback on
content you're responsible for. To follow content you didn't create, use
{doc}`watch-content`: it sends an email when a watched item changes. Watched
content doesn't show up in the bell yet.

## Who it's for

- **Authors**, to notice when colleagues like, edit, publish, or retract their
  content—without checking each page.
- **Reviewers and Content Owners**, to see due reviews, delegated reviews,
  and feedback without depending on email.
- **All logged-in users**, as one place for updates that concern them.

## Capabilities

- A **bell with an unread badge** in the header, also in the compact
  workspace header.
- A **dropdown** with the five latest notifications.
- An **overview page** at `/notifications`, newest first and grouped by day.
- **Mark as read**: one notification, or all at once.
- **Preferences**: switch each notification type on or off.

```{image} /_static/images/notification-center/bell-dropdown.png
:alt: The header bell with an unread badge and the dropdown of the latest notifications
:width: 400px
```

```{image} /_static/images/notification-center/overview.png
:alt: The notifications overview page with notifications grouped by day
```

```{image} /_static/images/notification-center/workspace-header.png
:alt: The bell with its unread badge in the compact workspace header
```

## Behaviour & rules

:::{admonition} For QA and product owners
:class: tip
This section is the behavioural spec. Treat each rule as a testable assertion.
:::

### What creates a notification

| Type | Created when | Who is notified |
|------|--------------|-----------------|
| Like | Someone likes the item through `@vote`. Taking a like back creates nothing. | The item's creators |
| Edit | Someone edits the item. | The item's creators |
| State change | Someone runs a workflow transition, such as publish or retract. | The item's creators |
| Review due | The daily reminder job finds the item's next review date is today. | The reviewer; without one the Content Owner, then the CLM Authors, then the creator |
| Review delegated | Someone delegates the item's review through `@review/delegate`. | The new reviewer |
| Feedback | Someone sends the item's feedback form. | Whoever gets the feedback email: "Feedback to", or the Content Owner when "Feedback to" has no email address |

- {doc}`CLM <content-lifecycle-management>` fields point to Person items. A person is notified only if their Person
  item is linked to a user account.
- The Content Owner can be inherited from a parent folder. It gets review and
  feedback notifications only, not likes, edits, or state changes.
- Review reminders have no actor, and neither has feedback from an anonymous
  visitor. The feedback notification doesn't contain the message: it stays in
  the feedback email.
- Review and feedback notifications come **in addition to** the emails, which
  are unchanged. They're only created when
  {doc}`content review <content-review-reminders>` is enabled (review types) and
  the notification center is on.

- **Your own actions never notify you.**
- **Repeated edits merge.** Edits by the same person on the same item within
  15 minutes become one notification, as long as it's still unread.
- Adding or removing a child item doesn't count as an edit of its container.
- Each user keeps their **200 newest** notifications. Older ones are dropped.

### What you see

- Each entry shows the person's full name, the action, the item's current title
  as a link, and the relative time. Edits add a **View changes** link to the
  item's version history.
- On the overview page, entries also say why you see them ("You are an author
  of this item", "You are responsible for reviewing this item", or "You receive
  the feedback on this item").
- Unread entries have a tinted background and a dot.
- Entries about content you can no longer view—for example deleted or now
  private—are **hidden** and don't count as unread.

### Reading

- Following an entry's link marks it as read.
- The check button marks one entry as read; **Mark all as read** marks all.
- The **Unread** tab lists unread entries only. Entries you read there leave
  the list right away.

### Freshness

- The bell refreshes when you log in, on every page navigation, and every
  60 seconds while the page stays open. Opening the dropdown refreshes it too.
- Tabs in the background don't refresh. Switching back to a tab refreshes its
  bell right away.
- There is no real-time push in the MVP.

### Preferences

- The gear button on the overview page opens **Notification preferences**, with
  one checkbox per type. All types are on by default.
- A change is saved right away and applies to **new** notifications only.

```{image} /_static/images/notification-center/preferences.png
:alt: The notification preferences popover with one checkbox per notification type
:width: 600px
```

### Authentication

- Anonymous users see no bell. Opening `/notifications` redirects to the login
  page.

## Configuration

Site administrators turn the whole notification center on or off with
**Enable Notification Center** in the **Intranet Settings** control panel.

- It's **on** for new sites and **off** for sites upgraded from an earlier
  version.
- When it's off, no notifications are created, the bell, the menu entry, and
  the `/notifications` page are gone, and the REST endpoints answer
  `404 Not Found`.
- Turning it off keeps the stored notifications. Turning it on again shows
  them again, but nothing that happened in between.

Developers can pause notifications for one script or batch job, without
turning them off for everyone. See
{doc}`/developer/how-to-guides/pause-notifications`.

Each user sets their own preferences.

## Demo content

Sites created with the example content include notifications for Anna Becker
(`a.becker`): colleagues liked, edited, published, and retracted her pages
under `/benachrichtigungen-demo`. To make the times recent again, stop the
backend and run `make -C backend notifications-demo`.

## REST API

All endpoints are on the site root and need a logged-in user.

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `@notifications` | List notifications, newest first, with `items`, `items_total`, and `unread`. Accepts `b_start`, `b_size`, and `unread_only`. |
| `PATCH` | `@notifications` | Mark as read: `{"ids": [...]}` for some, `{}` for all. |
| `GET` | `@notifications-settings` | Read your preferences. |
| `PATCH` | `@notifications-settings` | Update your preferences, for example `{"like": false}`. |

See the {doc}`API reference </developer/reference/api/notifications>` for the full request and response formats.

## Documentation

For users:

- Tutorial: {doc}`/tutorials/follow-activity-on-your-content`
- How-to: {doc}`/how-to-guides/notifications/read-notifications`
- How-to: {doc}`/how-to-guides/notifications/choose-notifications`
- How-to: {doc}`/how-to-guides/notifications/turn-notification-center-on-or-off`
- Explanation: {doc}`/concepts/notifications`

Related feature: {doc}`watch-content`.

For developers:

- Explanation: {doc}`/developer/concepts/notifications`
- How-to: {doc}`/developer/how-to-guides/add-notification-type`
- How-to: {doc}`/developer/how-to-guides/refresh-notification-demo`
- How-to: {doc}`/developer/how-to-guides/pause-notifications`
- Reference: {doc}`/developer/reference/api/notifications`
- Reference: {doc}`/developer/reference/components/notifications`
