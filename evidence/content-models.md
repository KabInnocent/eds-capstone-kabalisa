# Content models

Every block is shown as it appears in da.live: a table whose first row is the block name (plus variant), followed by the rows and cells an author fills in. "Acme" stands in for the real company name.

## hero

| Hero                                                |
| --------------------------------------------------- |
| [image: colleagues around a table]                  |
| # Your next role starts here                        |
| Join a friendly company that ships useful software. |
| **[Browse the vacancies](/en/jobs)**                |

- A single cell holds everything, top to bottom: picture, Heading 1, a sentence, one bold link.
- The bold link is turned into a button by the block.
- Picture and heading are the only mandatory parts; the text and button can be left out.
- This heading is the page's only H1.

## teaser

| Teaser (dark) |                                                     |
| ------------- | --------------------------------------------------- |
| [image]       | **Teams**                                           |
|               | ## Work close to the product                        |
|               | Each project is run by a few people who talk daily. |
|               | [About the teams](/en/about)                        |
| [image]       | **Places**                                          |
|               | ## Turin, Bologna or from home                      |
|               | Pick the setup that suits you.                      |
|               | [Where we work](/en/about)                          |
| [image]       | **Growth**                                          |
|               | ## Time set aside to learn                          |
|               | A yearly budget for courses and conferences.        |
|               | [Read more](/en/about)                              |

- Each row is one teaser with two cells: the picture on the left, the text on the right.
- The right-hand cell contains, in order: an optional bold label, a Heading 2, a short sentence and a link.
- The home page uses three rows, which produce three teasers inside one block.
- `(dark)` is an optional variant with a dark background.
- If a row has no link, it renders as a card without a click target.

## jobs

| Jobs                                     |
| ---------------------------------------- |
| [/en/jobs-data.json](/en/jobs-data.json) |

- A single cell with the path to the vacancies sheet of that language (`/it/jobs-data.json` on Italian pages).
- The block first builds a location dropdown from the sheet (an "all" option plus each distinct location), then lists the vacancies: role as a heading, linked when `Link` has a value, with location and team shown as labels.
- If nothing matches the chosen location, or the sheet is empty or cannot be fetched, a message appears instead of a blank space. Texts come from the `location-label`, `all-locations` and `no-jobs` placeholders.
- Rows lacking a `Role` are ignored.

## latest-pages

| Latest pages |
| ------------ |
| 4            |

- A single cell with the number of entries to show. A blank or invalid value means 3.
- Lists the most recently changed pages found in `/<lang>/query-index.json`, each with a title link and a description. The current page, the language home page and pages marked `noindex` are skipped.
- If the index is unreachable the block renders nothing.

## columns

| Columns                          |                                 |         |
| -------------------------------- | ------------------------------- | ------- |
| ## Our values                    | ## Our offices                  | [image] |
| Be curious, be kind, ship often. | Turin and Bologna, plus remote. |         |

- One row; each cell is a column (two or three), and a cell can contain several paragraphs, headings or a picture.
- Used on the About page.

## fragment (newsletter)

| Fragment                                             |
| ---------------------------------------------------- |
| [/en/fragments/newsletter](/en/fragments/newsletter) |

- A single cell with the path of the fragment; Italian pages point to `/it/fragments/newsletter`.
- Placed at the bottom of every page. The fragment itself is ordinary content: a Heading 2, one line of text and a bold "Sign up" link.
- Changing and publishing the fragment updates all pages that include it.

## metadata

| Metadata    |                                                   |
| ----------- | ------------------------------------------------- |
| Title       | Vacancies                                         |
| Description | Current openings at Acme, filterable by location. |

- Key in the left column, value on the right. Every page needs a Title and a Description.

## Navigation document (`/<lang>/nav`)

Three sections split by section breaks (`---`); no block table is used:

```
[Acme Careers](/en/)
---
- [Vacancies](/en/jobs)
- About us
  - [Company](/en/about)
  - [Working at Acme](/en/life)
---
- [EN](/en/)
- [IT](/it/)
```

- "About us" has no link of its own; the nested list under it turns it into a dropdown.
- The code rewrites EN and IT to the equivalent page in the other language (`/en/jobs` and `/it/jobs`), and sends the visitor to that language's home when no equivalent exists.

## Sheets

`/<lang>/jobs-data`, one row per vacancy:

| Role                     | Location | Team          | Link                      |
| ------------------------ | -------- | ------------- | ------------------------- |
| Support engineer         | Turin    | Support       | /en/jobs/support-engineer |
| Technical writer         | Bologna  | Documentation | /en/jobs/technical-writer |
| Customer success manager | Remote   | Customer care |                           |

- Change request: the `Team` column becomes `Department`. Release 1 reads `Department` and falls back to `Team`; the sheet is then migrated; release 2 removes the fallback.

`/<lang>/placeholders`, with `Key` and `Text` columns in each language's own sheet (both languages shown together here):

| Key            | Text (EN)                       | Text (IT)                      |
| -------------- | ------------------------------- | ------------------------------ |
| location-label | Filter by location              | Filtra per sede                |
| all-locations  | Every location                  | Tutte le sedi                  |
| no-jobs        | No vacancies match your choice. | Nessuna posizione corrisponde. |

`/metadata` at the root (bulk metadata):

| URL           | nav     | footer     | template | Robots  |
| ------------- | ------- | ---------- | -------- | ------- |
| /en/\*\*      | /en/nav | /en/footer |          |         |
| /it/\*\*      | /it/nav | /it/footer |          |         |
| /\*/jobs/\*\* |         |            | article  |         |
| /drafts/\*\*  |         |            |          | noindex |

`/redirects` at the root:

| Source   | Destination |
| -------- | ----------- |
| /careers | /en/jobs    |
