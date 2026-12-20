# Local admin user guide

Set up the local database, seed the fixtures, provision a disposable owner and start the loopback app. [Database setup](DATABASE_SCHEMA.md) · [Owner provisioning](AUTHENTICATION.md)

Open `/admin/login`. The workspace shows project, draft, journey and venture counts from the database and a recent activity list. On a narrow screen, use the collapsible Admin navigation menu.

Use **Projects** to search or filter the inventory. Open a project to edit its draft, or select **Create project** to start a new record. Pick a stable lowercase slug before the first save. The editor separates confirmed contributions, public product features and private verification notes. Use the position field to prepare an intended order for future publication.

Use Profile, Experience, Education, Skills, Ventures, Journey, Achievements, Philosophy, Impact and Settings for editorial sections. Add, remove and move items within a collection using the controls beside each item. Save each open editor independently.

Saving a draft does not change the live site. The form values are validated on the server. If the saved revision changed since the form loaded, the application rejects the stale save. Reload after a concurrent update before editing the newer draft. Under **Publication**, open the private preview and review the saved revision. Use the confirmation checkbox before publishing, unpublishing, archiving or restoring a revision. [Publishing workflow](PUBLISHING_WORKFLOW.md)

The Security screen revokes all active sessions. Activity lists recent administrative events. Use **Media** for private assets, and **Résumé** to review and explicitly approve the current PDF. Recruiter Mode displays the selected résumé when the build uses published content. [Media and résumé management](MEDIA_MANAGEMENT.md)
