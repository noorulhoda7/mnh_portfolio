# Media and résumé management

The local library stores uploaded bytes in PostgreSQL behind owner authorization. Its protected delivery endpoint uses private no-store, noindex and MIME-sniffing protection. Files receive random asset identifiers. User-supplied filenames are never storage paths.

The local adapter accepts PNG images and PDF documents up to 800 KB. PNG uploads undergo signature, chunk checksum and dimension checks and strip ancillary metadata other than transparency needed for display. PDF uploads must match the file signature and trailer marker. The library offers PDFs as downloads for review, and does not treat file signature checks as document scanning. SVG and executable file types are excluded. Record alternative text for each image. Keep identifiable group photographs private until permissions are confirmed.

The résumé screen uploads private versions, allows review by downloading the protected file and explicitly approves the selected version. Approval and selection are separate from upload. The database limits the system to one approved active version. Selecting another version atomically replaces the active record and returns the previous file to private status. A previously approved version remains available for reselection. Use the approval controls only after reviewing a PDF for sensitive information.

Use **Delete unused file** to remove a private unreferenced asset's bytes. The audit record and asset metadata remain. Media metadata and project references are visible in the workspace. Hosted delivery, Cloudinary access-control qualification and off-site media backups require owner-approved infrastructure.
