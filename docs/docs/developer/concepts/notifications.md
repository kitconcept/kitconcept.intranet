---
myst:
  html_meta:
    description: "Architecture of the notification center: events, storage, read-time filtering, and polling, with the trade-offs behind them."
    keywords: "notifications, architecture, annotations, events, subscribers, polling, design"
doc_type: explanation
audience: developer
status: draft
last_updated: 2026-11-16
---

# Notification center architecture

The notification center is deliberately small.
It's an MVP that shows the feature end to end, and leaves room for the parts that will come later: notifications about watched content, email delivery, and real-time updates.
This page explains how the pieces fit together, and why they're built the way they are.

## Overview

```text
 content event                      backend                                 frontend
 ─────────────                      ───────                                 ────────
 IObjectModifiedEvent ─┐
 IAfterTransitionEvent ─┼─► notify_authors(obj, type) ─► add_notification ─► site root annotation
 @vote (like)  ─────────┘     one call per creator          per-user list          │
                                                                                   │
                         GET @notifications ◄── filter by catalog permissions ◄────┘
                                │
                                ▼
                 NotificationsPoller (login, navigation, every 60 s)
                                │
                                ▼
                 state.notifications ─► NotificationBell, /notifications
```

1.  Something happens to a content item: it's edited, it goes through a workflow transition, or it gets a like.
2.  The backend creates one notification per **creator** of the item, unless the creator is the person who acted.
    Content review and feedback notify the people responsible for the item instead.
3.  The notifications are stored per user on the site root.
4.  The frontend asks for them regularly and shows them in the bell and on the overview page.

## Producing notifications

Notifications come from two event subscribers and one explicit call, all in `kitconcept.intranet.notifications`:

| Source | Type | Where |
|--------|------|-------|
| `IObjectModifiedEvent` on `IDexterityContent` | `modified` | `subscribers.modified` |
| `IAfterTransitionEvent` on `IDexterityContent` | `transition` | `subscribers.transitioned` |
| Adding a like in the `@vote` service | `like` | `services/votes.py` calls `notify_authors(context, "like")` |
| The daily review reminder job | `review_due` | `utils/review_due_notifier.py` calls `notify_users(obj, [userid], "review_due", system=True)` |
| Delegating a review in `@review/delegate` | `review_delegated` | `services/review.py` calls `notify_users` for the new reviewer |
| Sending the feedback form, `@contact-form-feedback` | `feedback` | `services/feedback_contact_form.py` calls `notify_users` for the feedback recipient |

Likes have no event of their own, so the `@vote` service calls `notify_authors` itself, only when a like is **added**.

`notify_users(obj, userids, type_, extra, system)` notifies the given users instead of the authors.
The actor is the current user, or nobody when anonymous or with `system=True`.
The reminder job runs as a script with adopted roles, so it passes `system=True` rather than relying on the current user.
The review types are only created when content review (`kitconcept.intranet.enable_content_review`) is on.

Two kinds of events are ignored:

- `IContainerModifiedEvent`, fired on a container when a child is added or removed.
  For an author, that isn't an edit of their page.
- The `IAfterTransitionEvent` fired on creation, which has no transition.
  It sets the initial state; nobody did anything.

`notify_authors` never raises.
A failure to store a notification is logged, and the edit, transition, or like goes through.
Notifications are a side effect; they must never block real work.

(notifications-switch)=

### Turning notifications off

Two switches stop notifications, both in `kitconcept.intranet.notifications.switch`:

| Switch | Scope | Set by |
|--------|-------|--------|
| `kitconcept.intranet.enable_notification_center` | The whole site, until changed | Site administrators, in the Intranet Settings |
| `notifications_paused()` | The current thread, inside a `with` block | Scripts and batch jobs |

The subscribers stay registered either way: ZCML registers them at startup, and they can't be removed at runtime.
Instead, `notify_authors` and the `moved` subscriber first call `notifications_active()`, and return right away when the setting is off or the thread is paused.
That costs one cached registry lookup per event, and nothing is written.

Pausing also skips the version updates described in {ref}`notifications-polls-nothing-new`.
A title changed by a batch job shows up in the bells of its authors within the hour.

Nothing is queued while notifications are off or paused: what happens in that time never notifies anyone.
Stored notifications are kept.

The pause also stops the watch emails ({doc}`watch-content`), so a script needs only one `with` block to keep the whole intranet quiet.
The notification center's setting doesn't: watch emails have their own setting, `enable_content_watching`.

The setting also hides the frontend: `@site` exposes it, and the bell, the poller, the menu entry, and the `/notifications` page check it.
The REST endpoints answer `404 Not Found` while it's off.

It works like the watch feature's `enable_content_watching` setting: on for new sites, and turned off by an upgrade step, `20261116002`, for existing ones.

### Who is notified

Likes, edits, and state changes go to the item's Dublin Core **creators**, from `listCreators()`.
Creators are always there, are maintained by Plone, and editors can change them in the **Ownership** tab.
The CLM behavior's `authors` field isn't used for them: only site administrators can edit it, and it's often empty, while every item has at least one creator.
The CLM Authors are only a fallback for review reminders, below.

The other types go to the people responsible for the item:

| Type | Recipients, the first that resolves to a user |
|------|-----------------------------------------------|
| `review_due` | `review_assignee`; the Content Owner, inherited from the nearest parent; all CLM Authors; the creator |
| `review_delegated` | The new `review_assignee` |
| `feedback` | The Person whose address gets the feedback email: "Feedback to" (`feedback_person`) if it has a `contact_email` the sender can see, else the Content Owner. Nobody when the email goes to the default feedback address. |

The Content Owner doesn't get likes, edits, or state changes: an inherited owner of a large section would get every change in it.

CLM fields store the UIDs of Person items.
`kitconcept.intranet.notifications.clm` resolves them to user IDs through the Person's linked user (`IPloneUser`); a Person without one is skipped.

The actor is never notified about their own action.
Anonymous likes, edits, and state changes notify nobody: there's nobody to name.
Review reminders and anonymous feedback are stored with `actor` set to `null`; the frontend words them without an actor.

## Storage

Everything is stored in one annotation on the site root, under the key `kitconcept.intranet.notifications`:

```text
PersistentMapping
├── "items":    OOBTree  userid → PersistentList[PersistentMapping]   (newest first)
├── "settings":   OOBTree  userid → PersistentMapping {type: bool}
├── "versions":   OOBTree  userid → int   (changes whenever the user's list may look different)
└── "recipients": OOBTree  UID → OOTreeSet[userid]   (who got a notification about the item)
```

Each stored notification holds `id`, `type`, `actor`, `uid`, `title`, `created`, `read`, and, for transitions, `transition`, `review_state`, and `review_state_title`.

Why this shape:

- **One entry per user in a B-tree.**
  Writes for different users touch different persistent objects, so two people liking two different pages at the same time rarely conflict.
- **No catalog, no content objects.**
  Notifications aren't content: they don't need workflows, permissions, URLs, or search.
  Storing them as content would make every like and edit write several catalog indexes.
- **A cap of 200 per user** (`MAX_PER_USER`).
  The oldest entries are dropped on insert, so storage stays bounded without a cleanup job.
- **References by UID.**
  The stored `title` is only a fallback; the title and URL are resolved when the list is read, so renames and moves are reflected.

The trade-off is that you can't query the data across users, for example for everything Ben did today.
The MVP doesn't need that.
If a later version does, the storage can move to a dedicated table or a catalog without changing the REST API.

## Merging repeated edits

Editors often save a page several times in a few minutes.
`add_notification` merges a new `modified` notification into an existing one when all of these hold:

- same item, same actor, same type;
- the existing one is unread;
- it was created less than 15 minutes ago (`COLLAPSE_WINDOW`).

The existing entry moves back to the top with the new time and title.
Once the recipient reads it, the next edit starts a new notification, because they've seen the earlier one.

Likes and transitions aren't merged: each is a distinct event the author cares about.

## Permissions at read time

`GET @notifications` resolves every stored UID through the catalog as the **current user**, with `api.content.find(UID=...)`.
Entries whose item the user can't find are skipped, and aren't counted as unread.

This is checked on read, not on write, because permissions change.
A page can be retracted, moved into a private workspace, or deleted after the notification was created.
Filtering on read means a notification never leaks the title of content the user may no longer see, and comes back if access is restored.

The same lookup provides the current URL, title, and portal type, and the actor's full name is looked up once per actor per request.
Workflow state titles are stored untranslated and translated with the `plone` domain in the request's language, so a user sees "Veröffentlicht" or "Published" depending on their language, whoever triggered the transition.

## Preferences

Preferences are a map of notification type to boolean, defaulting to `true` for every type.
They're checked when a notification is **created**, so switching a type off doesn't hide the ones already there.
That's simpler to reason about: what's in your list is what happened while the type was on.

## Delivery by polling

The frontend has no push channel.
`NotificationsPoller`, an app extra, fetches the five latest notifications and the unread count:

- when the user token appears, for example after login;
- on every route change;
- every 60 seconds while the tab is visible;
- when a hidden tab becomes visible again.

Opening the bell's dropdown fetches again.
Hidden tabs don't poll: background tabs are a large share of open tabs, and nobody looks at their bell.

Polling was chosen over WebSockets or server-sent events because it works with every Plone deployment as is: no extra service, no sticky sessions, no proxy configuration.
The cost is a delay of up to a minute when the user stays on one page.

(notifications-polls-nothing-new)=

### Polls that find nothing new

Most polls find nothing new.
A full answer loads all of the user's notifications, runs a catalog query for their items, and looks up the actors' names, only to return the same five entries again.
So `GET @notifications` answers with an `ETag` and `Cache-Control: private, no-cache`.
The browser stores the response, and on the next poll asks whether it's still current, with `If-None-Match`.
If the ETag still matches, the service returns `304 Not Modified` before doing any of that work, and the browser hands the stored response to the frontend.
The frontend code doesn't know about any of this.

The ETag is a hash of:

- the user ID;
- the user's **version**, a counter in the `versions` B-tree;
- the query string;
- the current language, because state titles are translated;
- the current hour.

`storage.touch()` changes the version whenever the user's list may look different:

| Change | Where |
|--------|-------|
| A new or merged notification | `add_notification` |
| Notifications marked as read | `mark_read` |
| An edit or transition of an item the user authors or has a notification about, even when it creates no notification, for example their own edit | `notify_authors` |
| An item the user authors or has a notification about is moved, renamed, or deleted, also through a parent | the `IObjectMovedEvent` subscriber |

Review and feedback notifications go to people who may not author the item, such as reviewers and Content Owners.
`add_notification` records each recipient under the item's UID in `recipients`, and `storage.touch_item()` touches them after the creators.
When the item is deleted, its entry in `recipients` is removed.
Notifications stored before `recipients` existed went only to creators, who are touched anyway, so existing sites need no migration.
Only users who already have notifications get a version; for everyone else there's nothing to invalidate.

The hour is a safety net for changes no subscriber sees, such as new local roles that hide an item, a renamed actor, or a changed list of creators.
Those show up within an hour at most, when the ETag changes anyway.

The fetching lives in the poller, not in the bell, because the Volto Light Theme header renders the `headerTools` slot more than once.
A bell that fetched by itself would fire one request per rendered copy.

## Frontend state

All notification data is in `state.notifications`.
Lists are stored under `subrequests`, `latest` for the bell and `list` for the overview page, so both can be on screen with different batch sizes.
The unread count is global, and is updated from every list response.

Marking as read updates every list, so the bell and the page stay consistent without fetching again.
The count only drops by notifications that were still unread, so clicking a read one again doesn't lower it.

## Relation to watching

{doc}`Watching content <watch-content>` is a separate feature that reacts to the same events.
The two pipelines don't share code or storage:

| | Notification center | Watching |
|-|---------------------|----------|
| Recipients | The item's creators | The item's watchers, from the `kitconcept.intranet.watchers` annotation |
| Events | `IObjectModifiedEvent`, `IAfterTransitionEvent`, likes in `@vote` | `IObjectModifiedEvent`, `IAfterTransitionEvent` to `published`, `IAfterCheckinEvent` |
| Content state | Any | Published only |
| When | Synchronously, in the event subscriber | Queued per transaction; built in a before-commit hook, sent after a successful commit |
| Output | A stored entry, read through `@notifications` | An email |
| Opt out | Per type, `@notifications-settings` | Per item, `@watch` |

A user who authors and watches an item gets both a bell notification and an email for the same edit.

Watched content isn't in the notification center yet.
The natural place to join them is `_build_mails()` in `kitconcept.intranet.utils.watch_notifier`.
It runs in a before-commit hook, once per changed item, and already has the item, the editor, and the watchers who can view the item.
Calling `storage.add_notification()` there, for each recipient and with a new type such as `watched`, would store the entries in the same transaction as the change.
The overview page would then need a second reason line, "You watch this item."
Watch emails are only built for published content; a bell entry for watched content could follow the same rule or not, which is a product decision.

## Limits and future work

Known limits of the MVP:

- **Only creators and the people responsible for reviews and feedback are notified.**
  Watchers get emails from the watch feature, but nothing in the bell.
- **Overdue reviews aren't reminded again.**
  The reminder job only matches today's due date.
  Watching whole areas isn't supported by either feature.
- **No email.**
  The notification center itself sends none.
  Review reminders and feedback still send their own emails, unchanged.
  An email digest would read from the same storage.
- **No real-time push.**
  The REST API stays the same if push is added; the poller would only become a fallback.
- **No cleanup beyond the cap.**
  Notifications of deleted users stay in storage.
- **Notifications are created synchronously**, in the same transaction as the change.
  For pages with many creators this is a few extra writes; a queue would only pay off with large fan-out, such as watched areas.

To add a type within the current design, see {doc}`/developer/how-to-guides/add-notification-type`.

## See also

- {doc}`/developer/reference/api/notifications`
- {doc}`/developer/reference/components/notifications`
- {doc}`/concepts/notifications`
- {doc}`security-model`
- {doc}`watch-content`
