# Seed Trader field guides

[Browse by crop and variety](read/README.md) · [Contribute a guide or photo](CONTRIBUTING.md) · [Use the data](#developer-quick-start)

| I want to… | Start here |
| --- | --- |
| Find evidence of U.S. cultivation | [National crop tables and five years of Colorado trials](records/README.md) · [Coverage limits](records/METHOD.md) |
| Pick a variety | [Tomatoes](read/tomato.md) · [Lettuce](read/lettuce.md) · [Beans and peas](read/README.md#beans-and-peas) |
| Start seeds | [Compare methods and seed depths](read/SOWING.md) · [Basil germination](read/basil.md#germinate) · [Carrot germination](read/carrot.md#germinate) |
| Save seed | [Collect tomato seed](read/tomato.md#collect-seed) · [Clean and dry sunflower seed](read/sunflower.md#clean-and-dry) |
| Check a recommendation | Follow the source links beneath each step. Use **Edit step** to find the original Markdown. |

## Before saving seed

Choose healthy plants. Open-pollinated varieties are easier to reproduce. Nearby compatible plants can cross, and hybrid offspring may differ from the original. Dry seeds completely before sealing. Label each batch with variety, place and harvest date. Store cool, dark and dry. Follow packet instructions and local growing advice for your climate.

[Suggest a correction](../../issues/new) or [contribute a guide](CONTRIBUTING.md).

Original writing © Seed Trader Guides contributors, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Seed Trader Guides contributors, link to this repository and the license, and indicate changes. Linked references remain their authors’ work.

## Developer quick start

Node.js 22+ · npm ci --ignore-scripts · npm run build · npm test

The source of truth is [plant YAML](plants/) and [Markdown steps](steps/), checked against [JSON Schema](schemas/). See [contribution and image instructions](CONTRIBUTING.md).

- [catalog.json](catalog.json) is the portable version 1 export. Find a plant by id, then resolve its ordered steps against the top-level steps array. Each step has its own citations and optional media. Additional techniques are separate from the four core sections.
- [Black Krim](plants/black-krim.yaml) inherits tomato taxonomy, cultivation and procedures. Scalars override parent values. Parameters and phases override one key at a time. A supplied list replaces the inherited list. Source lists are combined. Parent cycles are invalid.
- [Dry storage](steps/dry-storage.md) demonstrates one technique shared by multiple crops.
- guides/ remains the flat species-only compatibility export. Pin consumers to a reviewed Git commit. A new cultivar does not create a new legacy guide.

Use stable IDs rather than file positions. Measurements carry explicit units. Missing fields mean unknown, not zero. References are evidence links, not a grant to reproduce their contents.

### Illustrated reference guide

Start with [tomato](plants/tomato.yaml) and [one illustrated step](steps/tomato-germinate.md). The four pictures are AI illustrations for orientation, unsuitable for diagnosis. Credit the creator and license alongside each image. Use a unique asset ID and a repository-relative file. Describe visible details in alt text and put the practical takeaway in the caption.

Order steps within each stage. Put regional advice in sourced prose. Use germinationMixTemperature for the starting medium (°F), soilPH for the site, hardeningDuration for outdoor acclimation (weeks), and vineSpacing only for vining plants (feet). Count startBeforeTransplant back from a locally chosen transplant date. Omit unknowns. Black Krim inherits these species defaults. Override a stage by supplying its entire ordered list.

Run npm ci, npm run build and npm test. Commit the source, media, catalog, generated guides and read/ pages together.
