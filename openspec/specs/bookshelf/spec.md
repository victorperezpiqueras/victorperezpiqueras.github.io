# bookshelf Specification

## Purpose
Defines the Bookshelf section: the 3D shelves that present the owner's professional reading.

## Requirements

### Requirement: Desktop-only section
The Bookshelf SHALL be available on viewports of 768px or wider and left out of the tabs on narrower ones.

#### Scenario: Mobile
- **WHEN** the site is opened on a viewport narrower than 768px
- **THEN** there is no Bookshelf tab

### Requirement: Shelves by topic
The section SHALL group the books in labelled shelves, in this order: Agility & DevOps, Software, In Progress.

#### Scenario: Book placement
- **WHEN** a book is tagged with one of the shelf topics
- **THEN** it is displayed on that shelf

#### Scenario: Highlight a shelf
- **WHEN** the visitor hovers a shelf label
- **THEN** the label and its shelf are enlarged

### Requirement: 3D books
Each book SHALL be drawn as a 3D volume that shows its title on the spine and reveals its cover on hover.

#### Scenario: Reveal the cover
- **WHEN** the visitor hovers a book
- **THEN** the book turns to show its cover

#### Scenario: Open a book
- **WHEN** the visitor clicks the cover of a book
- **THEN** the page of that book opens in a new tab
