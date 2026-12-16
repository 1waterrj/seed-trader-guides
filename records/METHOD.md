# Using the cultivation records

[Browse records](README.md) · [Source PDF addresses and SHA-256 hashes](sources.json) · [Contribute](../CONTRIBUTING.md)

## What counts as evidence

- **National categories.** Selected rows from the USDA National Agricultural Statistics Service 2022 Census of Agriculture (tables 35–38) and 2024 Census of Horticultural Specialties. The 2022 numbers are farms in the first 2022 column. The 2024 numbers are operations reporting sales in the first sales column, except table 18 which uses operations reporting production acreage. A sale is weaker evidence of local cultivation than a documented trial. Categories can overlap and can cover multiple species. No totals should be inferred by summing rows.
- **Trial observations.** Selected entries from the Colorado State University annual trial reports for 2021–2025, archived by the Colorado State Publications Library. The source page refers to the PDF viewer page, including preliminary pages. Names are as reported, with joined line wraps and normalized spacing. We expanded C and S in the propagation column to Cutting and Seed. Some labels are marketing names, experimental codes, hybrids, synonyms or spelling variants. The same entry can appear under different labels or in multiple settings. We retain these distinctions. Evaluators’ prose and photos are excluded.
- **Growing guides.** Only records with original, sourced instructions belong in [the guide catalog](../read/README.md). Do not infer growing conditions, seed fidelity, commercial availability or distribution rights from a trial entry.

## Coverage and corrections

This is a partial historical index. It misses home gardens, many Indigenous and heirloom varieties, older plantings, many regional trials, noncommercial collections and crops outside the selected tables. PDF extraction can introduce errors. The initial selection omitted many aggregate and wrapped labels, ambiguous column boundaries, combination planters and unrecognized formats. Exact duplicate rows were collapsed. Check the linked page before relying on a name or number.

For corrections, cite the PDF page and change the TSV source. Use UTF-8, one row per observation, no embedded tabs or line breaks. Preserve the original heading and add new report metadata to sources.json. A source key can refer to a PDF with several tables. Regenerate with npm run build and run npm test. For a new report layout, extend the table mapping and tests first.

These are factual extracts with source attribution. The guide license covers original writing. It does not relicense the cited reports or their images.

## Reproduce the initial selection

Download the 18 listed PDFs from [sources.json](sources.json) into a separate folder and name each by its key, such as csu-2025.pdf. With Python 3.10+ and Poppler available, run `python3 scripts/extract-records.py /path/to/pdfs /tmp/record-review` from the repository root. The script verifies each file hash before extracting rows. Diff both TSV files against the reviewed versions. Do not replace later editorial corrections automatically. Column positions are specific to these editions and can vary between Poppler versions.
