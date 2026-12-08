# Database schema

Prisma models a PostgreSQL foundation independently of the typed fixtures that drive the public site. Generate and validate locally without a database connection. Prisma CLI reads `DATABASE_URL` from the process environment when a database command eventually needs it.

| Domain           | Models                                                                |
| ---------------- | --------------------------------------------------------------------- |
| Identity         | AdminUser, Account, Session                                           |
| Profile          | Profile, SocialLink, Education, Experience                            |
| Projects         | Project, ProjectRevision, Technology, ProjectTechnology, ProjectMedia |
| Assets and audit | MediaAsset, AuditLog                                                  |

UUIDs identify records. Provider identities, public slugs and provider asset keys have unique constraints. Junction records use compound keys. Entries provide ordering keys and indexes for ordered reads. Foreign keys enforce revision ownership with compound relations. Audit rows retain actor references where available and survive actor deletion.

Project revisions carry display data and SEO metadata. A draft pointer and published pointer refer to separate revisions. Application code must publish atomically, retain immutable published revisions and return public projects only when the status is PUBLISHED and the published pointer exists. Future SQL migrations should add publication state checks and role grants. Administrative identity columns are scaffolding and require adaptation if the selected authentication provider has a different storage contract. Account records do not store provider tokens. Session storage expects a token digest.

Introduce Skill, SkillCategory, Venture, Achievement, Certificate, JourneyMilestone, Article, ArticleCategory, Tag, GalleryCollection, Testimonial, Enquiry, NewsletterSubscriber, VisitorFeedback, AvailabilityStatus and SiteSetting with the features that own their lifecycle, privacy and publishing rules. Test the first migration against disposable local PostgreSQL with representative records before requesting approval for a remote migration. Schema validation and client generation exercise schema tooling only.
