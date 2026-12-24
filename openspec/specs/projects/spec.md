# projects Specification

## Purpose
Defines the Projects section: the cards that present each project with its demo media, description, technologies and link.

## Requirements

### Requirement: Project cards
The section SHALL show one card per project, newest first, with title, description, demo image and technology badges. The newest project is the last one in the content file.

#### Scenario: Project order
- **WHEN** a project is added at the end of the project list in the content file
- **THEN** its card is displayed before the other projects, featured or not

### Requirement: Featured projects
A project marked as featured in the content file SHALL stand out with a "Featured" label and a highlighted edge on its card, and SHALL keep its place in the list.

#### Scenario: Feature a project
- **WHEN** a project is marked as featured in the content file
- **THEN** its card shows the "Featured" label and a highlighted edge, in the same position

#### Scenario: Project that is not featured
- **WHEN** a project is not marked as featured
- **THEN** its card is displayed without the label or the highlighted edge

### Requirement: Preview size
A card SHALL show its whole demo image without cropping, above the text on phones and tablets and beside it on wider screens, and SHALL NOT make the page scroll sideways.

#### Scenario: Preview at rest
- **WHEN** a card is displayed
- **THEN** its image is at least 624px wide on a 768px screen and at least 384px wide on a 1280px screen

#### Scenario: Enlarge the preview on desktop
- **WHEN** the visitor hovers a card with a mouse on a screen at least 1280px wide
- **THEN** its preview grows to the left, up and down, over the cards around it, until it is 1.15 times larger, or 1.35 times on a screen at least 1440px wide
- **AND** the rest of the card and the other cards keep their place and size, and the preview does not cover the text
- **AND** with the page at the top, the preview of the first card stays clear of the section tabs
- **AND** the preview returns to its size when the pointer leaves
- **AND** clicking anywhere on the card or its enlarged preview opens the project link

#### Scenario: Hover on narrower screens
- **WHEN** the visitor hovers a card on a screen narrower than 1280px
- **THEN** its preview is not enlarged beyond the card's own highlight

### Requirement: Animated demo preview
A card SHALL show a still image by default and its animated demo on request: while hovered with a mouse, or through a Preview button on touch screens. The demo SHALL be a muted video that loops and plays inside the card, and SHALL NOT be downloaded before it is requested.

#### Scenario: Preview on desktop
- **WHEN** the visitor hovers a card
- **THEN** the card is highlighted and its animated demo replaces the still image
- **AND** the still image returns when the pointer leaves the card

#### Scenario: Preview on touch
- **WHEN** the visitor taps the Preview button of a card
- **THEN** its animated demo replaces the still image and the button changes to Stop
- **AND** the still image returns when the visitor taps Stop

#### Scenario: Project without an animated demo
- **WHEN** a project is not marked in the content file as having a demo
- **THEN** its card shows no Preview button, and hovering it keeps the still image and requests nothing

#### Scenario: Demo that fails to load
- **WHEN** the visitor requests a demo and its video cannot be loaded
- **THEN** the still image remains displayed

#### Scenario: Demo of another shape than the still image
- **WHEN** a requested demo has loaded
- **THEN** only the demo is visible, and until then only the still image is

#### Scenario: Image loading
- **WHEN** the demo image of a card has not loaded yet
- **THEN** a loading spinner is shown in its place

### Requirement: Project link
A card SHALL open the project link in a new tab when the project has one.

#### Scenario: Open a project
- **WHEN** the visitor clicks or taps the card of a project with a link, outside the Preview button
- **THEN** the link opens in a new tab on the first click or tap

#### Scenario: Project without a link
- **WHEN** the visitor activates the card of a project without a link
- **THEN** nothing opens

### Requirement: Repository indicator
A card SHALL show the GitHub icon only when its link points to a repository.

#### Scenario: Link to a live site
- **WHEN** a project link is marked as not being a repository
- **THEN** the card shows no GitHub icon and still opens the link

### Requirement: Technology badges
Every technology attached to a project or a professional role SHALL be displayed as a badge with an icon and a readable name. Badges SHALL follow one order across all projects and roles, by stack layer: frontend and mobile, backend, data science, infrastructure and databases, developer tools, and game engines and hardware. Within a layer, languages, styling and runtimes SHALL come before frameworks, libraries and tools, and testing tools SHALL be in the layer they test.

#### Scenario: Known technology
- **WHEN** a project is tagged with "nodejs"
- **THEN** its badge shows the Node.js icon and a readable label instead of the raw tag

#### Scenario: Badge order
- **WHEN** two projects or roles share technologies, listed in a different order in the content file
- **THEN** their badges show those technologies in the same order

#### Scenario: Other technologies
- **WHEN** a project or role has more technologies than its core ones
- **THEN** its core technologies are followed by a badge with the number of the others, like "+4"
- **AND** hovering it, focusing it with the keyboard or tapping it shows the others, without opening the project link

#### Scenario: Icon unavailable
- **WHEN** a technology's icon can't be loaded
- **THEN** its badge shows the readable label alone, without a broken image
