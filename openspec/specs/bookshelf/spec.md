# bookshelf Specification

## Purpose
Defines the Bookshelf section: the 3D shelves that present the owner's professional reading.

## Requirements

### Requirement: Available on every screen size
The Bookshelf SHALL be available at every viewport width, with the shelves scaled to fit and the relative size of the books preserved.

#### Scenario: Mobile
- **WHEN** the Bookshelf is opened on a viewport narrower than 768px
- **THEN** every shelf fits the width without sideways scrolling

### Requirement: Shelves by topic
The section SHALL group the books in labelled shelves, in this order: Agility & DevOps, Software, In Progress.

#### Scenario: Book placement
- **WHEN** a book is tagged with one of the shelf topics
- **THEN** it is displayed on that shelf

#### Scenario: Highlight a shelf
- **WHEN** the visitor hovers a shelf label
- **THEN** the label and its shelf are enlarged

### Requirement: 3D books
Each book SHALL be drawn as a 3D volume that shows its title on the spine and reveals its cover on hover, on keyboard focus or on a first tap. The pointer in use SHALL decide the behaviour, so a device with both a mouse and a touch screen supports both.

#### Scenario: Reveal the cover
- **WHEN** the visitor hovers a book with a mouse, or focuses it with the keyboard
- **THEN** the book turns to show its cover

#### Scenario: Open a book
- **WHEN** the visitor clicks any part of a book, or activates it with the keyboard
- **THEN** the page of that book opens in a new tab

#### Scenario: First tap on a book
- **WHEN** the visitor taps a book that is not open
- **THEN** the book turns to show its cover and no page opens

#### Scenario: Second tap on a book
- **WHEN** the visitor taps the open book again
- **THEN** the page of that book opens in a new tab

#### Scenario: Tap elsewhere
- **WHEN** a book was opened by a tap and the visitor taps outside it
- **THEN** the book closes
- **AND** if the tap was on another book, that one shows its cover

### Requirement: Instructions fit the input
The section SHALL explain how to see a cover and open a book in the terms of the visitor's main input.

#### Scenario: Touch device
- **WHEN** the main input of the device cannot hover
- **THEN** the text explains tapping and does not mention hovering

#### Scenario: Mouse
- **WHEN** the main input of the device can hover
- **THEN** the text explains hovering, focusing and selecting
