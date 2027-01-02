# Changelog

What each version put in production brings. The format follows [Keep a Changelog](https://keepachangelog.com), and the
numbers follow [Semantic Versioning](https://semver.org): the first number changes when the interface with the knowledge
base breaks, the second for a feature, the third for a fix.

## 1.13.0 - 2027-01-02

### Added

- « Vérifier mon aménagement » : « Aucun de ces choix » at every step, the first screen included; each step waits for one choice at least (DEC-459).

### Changed

- The dependencies: Next.js 16.5.3, Nx 24.2.1, the SDKs of Google and of MCP, Lighthouse CI, and the sign-in action of Google Cloud in the workflows.
- The former address of the string light leads to the sheet about the light.

## 1.12.1 - 2027-01-02

### Fixed

- The tile of a product or of a kit no longer adds its own margin below it: the space around it is the one of the page.

## 1.12.0 - 2027-01-02

### Added

- A sheet may show the opinion of the author in a box of its text, beside his photo.

### Fixed

- The selected text shows everywhere: in the pale blue boxes, its color was the one of the box.

## 1.11.0 - 2027-01-02

### Added

- The tile of a product says, in green, when it belongs to the gear that the author takes today.
- The site is ready for the review of Google AdSense: its script in the `<head>` of every page, without any ad yet.

### Changed

- The pages of « Qui suis-je ? » stay out of the search engines and of the sitemaps.

### Removed

- The « Sommaire » box of the practical sheets.

### Fixed

- The page no longer flashes from a list to a sheet, nor while the thumbnails of a list load.

## 1.10.0 - 2027-01-02

### Added

- Each lesson leads to the practical sheet of its subject right after its first chapter, with « La fiche complète », in the
  eight languages.

### Changed

- « Vérifier mon aménagement » explains each point with the page that now holds its answer, a lesson or a sheet.
- The former address of a lesson leads to its sheet in the eight languages, translated addresses included.

## 1.9.0 - 2027-01-01

### Added

- « Mes tests matériel », one short list of the gear by need, in the eight languages, in place of the three showrooms.
- Each product of the list has its page, with what the author thinks of it; a page without a test stays out of Google.

### Changed

- The site takes a warm minimalist design, with the text sizes it had before.
- The former page of a product that left the list leads to the practical sheet of its need.

### Fixed

- PostHog no longer runs on the development site.

## 1.8.1 - 2027-01-01

### Fixed

- The button of the card of a bed stays on one line.

## 1.8.0 - 2027-01-01

### Added

- « Vérifier mon aménagement » has its links: in the menu, on the home page, and under the beds of every car.
- A bed for one is not recommended, with its reason, in a car whose rear bench folds in one piece.

### Changed

- The button of the card of a bed says « Voir les dimensions du matelas », in its middle, in the eight languages.
- « Recommencer », a button of « Vérifier mon aménagement », erases the answers and goes back to the first screen.
- `robots.txt` refuses the crawler of ElevenLabs, which read the site too fast.

### Fixed

- An address that can't exist, such as `/photos/1`, answers « page not found » instead of an error.

## 1.7.1 - 2026-12-31

### Changed

- The drawer of a bed, in the sheet of a car, shows its three views one under the other, without any sideways scroll.
- The photo of the author asks the search engines not to index it, and no structured data names it any more.

## 1.7.0 - 2026-12-30

### Added

- A practical sheet can open with its answer in a few sentences, one by line, over its photo.
- « Sommaire », in the practical sheets of four chapters or more: a folded list that leads to each chapter.
- Tables in the text of a sheet, readable on a phone.
- Photos of the author in the text of a sheet, with their caption, their place, their month, and the link to their outing.
- « Passer à la fiche suivante » at the end of a practical sheet: the next one alone, before « Continuer la lecture ».
- The icon of an outside link after the title of a YouTube video, in the sheets of the cars.

### Changed

- The practical sheets can be renumbered: the site finds a sheet by its address, no longer by its number.
- The photo of the header of a practical sheet has its caption when the author took it; an illustration has none, nor does
  the sheet of a car.
- The list of the sheets, the page of the gear, and the sections of the home page have more telling names, in the eight
  languages, and the first button of the home page is quieter.

## 1.6.0 - 2026-12-29

### Changed

- The home page says what a converted car is, who writes the site, and the « No-kit » philosophy, then leads to the
  sections of the site, in the eight languages.
- The practical sheets have their own page, `/fiches-pratiques` (`/en/guides`), which the menu opens.
- « Suivez-moi » above the profiles at the foot of every page, closer to what precedes it.

## 1.5.2 - 2026-12-29

### Changed

- The card of a bed, in the sheet of a car, says « Voir les dimensions » with an icon to enlarge, and no longer shows the
  tallest person.

## 1.5.1 - 2026-12-29

The tag 1.5.0 was withdrawn before anything was deployed: this version is the one that brings its content.

### Added

- Every sheet of a car shows the beds that fit in it, one person first, each a card with its drawing in volume and the
  tallest person it takes. A card opens a drawer with the four views, the sizes of the bed, and what it asks for.
- « Vérifier mon aménagement », in the eight languages: a few questions on your car, then what is to correct, what is to
  check, and what is already well done. The answers stay in your browser.
- Under the beds of a car, those that are not recommended, each with its reason.
- Each kit has its own bed, at its name, and each bed an approximate budget.
- The drawer of a bed says the length and the width of the mattress, and the depth of the boot.
- The Markdown version of the sheet of a car details its beds.

### Changed

- The sizes of a car are in the drawer of each bed; a car without a bed that fits keeps them in a table.
- The videos of a car are a list of cards, which open YouTube.
- The cars are sorted by brand, then by model.
- The former English and Dutch addresses of the Peugeot 206 lead to its new ones.

### Removed

- The line « Autres générations » and the volume of the boot, in the sheets of the cars.

## 1.4.2 - 2026-12-28

### Fixed

- The former address of a car or of a product under `/savoir` leads to its page instead of the list of the lessons.
- A video of YouTube plays inside the page on a phone, and offers only videos of its own channel at its end.

## 1.4.1 - 2026-12-27

The tag 1.4.0 was refused before anything was deployed: this version is the one that brings its content.

### Changed

- A case study is a chapter of the sheet of its car: the video of the owner, then the strengths of the conversion and
  what nobody should copy, each in its box, in every language.

### Removed

- The section « Études de cas pratiques »: its addresses lead to the sheets of the cars.

## 1.3.0 - 2026-12-26

### Added

- The safety sign at the top of the pages has a link « En savoir plus », which gives the reason of each rule.
- Case studies of cars converted by their owners, under « Études de cas pratiques », linked from the sheets of the cars.
- The sheet of a car names the other generations of its model.
- The list of the cars filters on a brand, in its address.

### Changed

- The rule about planks bears on the road only: a plank may carry the bed while the car is parked, then travels in the
  boot, the rear seat up.
- The cross that closes the menu and the windows stands out on both themes.

### Fixed

- The back button of the browser goes from the sheet of a car to the list of its brand.

## 1.2.1 - 2026-12-26

### Fixed

- The thumbnail of a video has an alternative text, the title of the video.

## 1.2.0 - 2026-12-26

### Added

- The site is watched every hour and every night: slow or cut pages, crawlers that read too fast or stop coming,
  addresses not found, heavy files. An MCP server of its own, `watch`, tells what it found.

## 1.1.3 - 2026-12-26

### Fixed

- A question to Léo asked from a page opened before a new version no longer fails: the page loads itself again and asks it.
- 70 former addresses that Google still showed as not found lead to the page of their topic.
- The illustrations made by an AI name the site as their creator, and their terms.

### Changed

- The screenshots of the installation prompt show the site as it is, and weigh 140 KB instead of 1.9 MB.
- `posthog-js` 1.467.13.

## 1.1.2 - 2026-12-25

### Fixed

- A category renamed in the knowledge base is renamed in the translated sheets too.
- After a refusal of Google for its quota, the chat starts no other call.
- The journal of a refused answer names the instructions of the conversation that wrote it.
- `list-events` accepts all its types with both actors.
- The translations of every page are published at once again, now that the pages cite more sources.

### Changed

- The chat reads the published lists of products once a question, not twice.

### Security

- The public web key of Firebase only serves to sign in.

## 1.1.1 - 2026-12-25

### Changed

- A page may cite as many sources as its facts ask for.

## 1.1.0 - 2026-12-25

### Added

- YouTube, Instagram, and Facebook in wide buttons, on the home page, at the foot of every page, and in the menu.
- The drawing of a bed is an image of its own, which a search of images can find, and the illustration of each model of
  car says what it shows and that an AI made it.
- The robots that read the site are told to PostHog as they pass, named by the networks they publish; the earnings of
  Amazon go through a command of the server.

### Changed

- « Continuer la lecture » shows five pages at most, always the same ones, all about the subject of the page.
- « Méthode utilisée » is open, on its first five notions.

### Security

- Seven regular expressions that a text written on purpose could slow down are replaced.

## 1.0.3 - 2026-12-25

### Changed

- The translated pages hold under a burst of a robot: the function `site` reads the list of the translations by language,
  keeps it in memory for a minute, and opens a new instance earlier; one instance stays ready in production.

## 1.0.2 - 2026-12-23

### Fixed

- A failed write of Firestore fails the publication or the deletion of an account that asked for it, instead of passing
  unnoticed: the account of a reader is deleted only once their events are cleaned.

### Changed

- The repository is public: a deployment of the production waits for the approval of the owner.

## 1.0.1 - 2026-12-23

The repository starts again from a clean history: the code of the site was a proof of concept until here.

### Added

- A README, a licence, a security policy, and this changelog.
- Each version gets its GitHub release, with its section of the changelog.

## 1.0.0 - 2026-12-23

The first version with a number. The site was already online.

### Added

- A tag puts a version in production, and the development environment receives each merge.
- Each pull request is checked: tests, builds, infrastructure, secrets, dependencies, SonarQube with the coverage.
- A second key for the agents that only read.
- The development environment only answers the addresses that are allowed.

### Changed

- The dependencies are updated once a month, a week after their release at the earliest.
- The account that deploys can act as four named accounts, instead of all those of the project.

### Removed

- The features that nobody used: news, galleries, thumbs under the answers of the assistant.

### Security

- A review of the whole code before its publication: quotas, relays, and links of the answers have tighter limits.
