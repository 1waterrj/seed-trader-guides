# Contributor workflow

Use Node.js 22 or newer. Fork, branch and install with npm ci --ignore-scripts. Never include private information, customer details, credentials or seller inventory.

1. Copy [tomato](plants/tomato.yaml) for a new species or [Black Krim](plants/black-krim.yaml) for a cultivar. Use permanent lowercase hyphenated IDs. Scientific names are editable labels. Each record requires its own HTTPS references. Cite evidence for numerical claims.
2. Write original prose under steps/ using [this example](steps/tomato-grow.md). Keep the Markdown body plain so it can safely appear in email. List source URLs in YAML front matter. Link steps by ID in reading order. Reference a reusable technique rather than duplicating it.
3. Run npm run build and npm test. Commit source and generated files together. Do not hand-edit catalog.json, guides/ or read/. Include a summary of evidence, region and any conflicting advice in the pull request.
4. Reviewers check botanical accuracy, cultivar scope, accessibility, safety, sources and permissions. A passing build cannot establish these. Preserve published IDs. Site imports use a separate, pinned revision.

## Optional step images

Place an original stripped JPEG (.jpg), PNG or WebP in media/ at the repository root, up to 4 MB each. Remove GPS and EXIF metadata before committing. Link each file from one step. Use a new asset ID when replacing a photograph. Example front matter entry:

```yaml
media:
  - id: tomato-seed-gel
    file: media/tomato-seed-gel.jpg
    width: 1200
    height: 800
    alt: Translucent gel around pale seeds in a halved tomato
    caption: The seed cavity before scooping
    creator: Your public attribution name
    source: https://example.org/replace-with-your-source
    license: CC-BY-4.0
```

Use your own work or verified CC BY 4.0 or CC0 material. Include the real source URL and disclose modifications in the caption. Submit only media you have permission to publish. You agree to release original writing under CC BY 4.0. Media retain their declared licenses. For a correction without code, open an issue with the affected ID, suggested change and evidence.

## Cultivation evidence

Use [the records workflow](records/METHOD.md) for historical crop or trial observations. These are maintained independently of the guide schema. A historical citation alone is insufficient to create a guide.
