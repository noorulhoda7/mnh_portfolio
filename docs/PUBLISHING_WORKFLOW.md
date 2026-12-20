# Publishing workflow

Save edits as a draft. Each edit creates a new saved revision and retains the previous published pointer. An authenticated preview displays a saved revision with no public caching or indexing. Open publication controls from the same editor.

- **Publish saved revision** selects the exact previewable revision in the publication record, updates its order where applicable, clears the draft pointer and records the publication event.
- **Unpublish** removes the record from published-state queries while preserving revisions for review and republishing.
- **Archive** hides the record from published-state queries and retains history. **Restore to drafts** requires an explicit publish step before public use.
- **Restore revision to draft** selects a revision from the same record. The current public revision is preserved until an explicit publish action.

The publication actions require owner authorization, same-origin submissions and explicit confirmation. The status and pointer update and audit event commit in one transaction. With `CMS_PUBLISHED_CONTENT=true` at build time, supported public routes read the current published pointers from PostgreSQL. The default offline build uses the approved fixtures.

Portrait and certificate files follow their revision. Uploading or attaching a file to a draft leaves it private. Publishing a reviewed revision grants public access. Replacing or withdrawing the live revision revokes the previous file URL on the next request. [Media privacy](MEDIA_PRIVACY_VERIFICATION.md)
