# projects Specification

## Purpose
Defines the Projects section: the cards that present each project with its demo media, description, technologies and link.

## Requirements

### Requirement: Project cards
The section SHALL show one card per project, newest first, with title, description, demo image and technology badges. The newest project is the last one in the content file.

#### Scenario: Project order
- **WHEN** a project is added at the end of the project list in the content file
- **THEN** its card is displayed first

### Requirement: Animated demo preview
A card SHALL show a still image by default and its animated demo while it is highlighted. One card at most SHALL be highlighted at a time.

#### Scenario: Preview on desktop
- **WHEN** the visitor hovers a card
- **THEN** the card is highlighted and its animated demo replaces the still image
- **AND** the still image returns when the pointer leaves the card

#### Scenario: Project without an animated demo
- **WHEN** a highlighted project has no animated demo
- **THEN** its still image remains displayed

#### Scenario: Image loading
- **WHEN** the demo image of a card has not loaded yet
- **THEN** a loading spinner is shown in its place

### Requirement: Project link
A card SHALL open the project link in a new tab when the project has one.

#### Scenario: Open on desktop
- **WHEN** the visitor clicks the card of a project with a link on a viewport of 768px or wider
- **THEN** the link opens in a new tab

#### Scenario: Open on mobile
- **WHEN** the visitor taps a card on a viewport narrower than 768px
- **THEN** the first tap only highlights the card and plays its demo
- **AND** a second tap opens the project link in a new tab

#### Scenario: Dismiss on mobile
- **WHEN** a card is highlighted and the visitor taps outside it
- **THEN** the card is no longer highlighted

#### Scenario: Project without a link
- **WHEN** the visitor activates the card of a project without a link
- **THEN** nothing opens

### Requirement: Repository indicator
A card SHALL show the GitHub icon only when its link points to a repository.

#### Scenario: Link to a live site
- **WHEN** a project link is marked as not being a repository
- **THEN** the card shows no GitHub icon and still opens the link

### Requirement: Technology badges
Every technology attached to a project or a professional role SHALL be displayed as a badge with an icon and a readable name.

#### Scenario: Known technology
- **WHEN** a project is tagged with "nodejs"
- **THEN** its badge shows the Node.js icon and a readable label instead of the raw tag
