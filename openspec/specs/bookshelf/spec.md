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
The section SHALL group the books in labelled shelves, in this order: Agility & DevOps, Software, In Progress. The label SHALL be on the front edge of the board, and a shelf without books SHALL NOT be displayed.

#### Scenario: Book placement
- **WHEN** a book is tagged with one of the shelf topics
- **THEN** it is displayed on that shelf

#### Scenario: Highlight a shelf
- **WHEN** the visitor hovers a shelf label
- **THEN** the label and its shelf are enlarged

### Requirement: Level shelves
The books SHALL stand on a board whose front edge is horizontal, all leaning to the left at the same angle.

#### Scenario: Any screen size
- **WHEN** the Bookshelf is opened on a mobile or a desktop viewport
- **THEN** the front edge of every board is horizontal
- **AND** every closed book leans to the left at the same angle, resting on the board

### Requirement: Books at real scale
Each book SHALL be drawn from its real height, cover width and thickness, at one scale shared by every book.

#### Scenario: Relative sizes
- **WHEN** two books are displayed
- **THEN** their heights, cover widths and thicknesses keep the proportion of the physical books

#### Scenario: Spine text
- **WHEN** a book is displayed
- **THEN** its title fits inside its spine

#### Scenario: Add a book
- **WHEN** the owner adds an entry with its real size and a cover image to the content
- **THEN** the book is displayed without any change to code or styles

### Requirement: 3D books
Each book SHALL be drawn as a 3D volume that shows its title on the spine and reveals its cover on hover, on keyboard focus or on a first tap. The pointer in use SHALL decide the behaviour, so a device with both a mouse and a touch screen supports both.

#### Scenario: Reveal the cover
- **WHEN** the visitor hovers a book with a mouse, or focuses it with the keyboard
- **THEN** the book turns to show its cover

#### Scenario: Move along a shelf
- **WHEN** the visitor moves the mouse along a shelf, in either direction
- **THEN** the book whose resting position is under the pointer opens, even if the cover of another open book is over it
- **AND** every book opens in turn and only one is open at a time

#### Scenario: Open a book
- **WHEN** the visitor clicks while a book is open, or activates a book with the keyboard
- **THEN** the page of that book opens in a new tab

#### Scenario: First tap on a book
- **WHEN** the visitor taps a book that is not open
- **THEN** the book turns to show its cover and no page opens

#### Scenario: Second tap on a book
- **WHEN** the visitor taps any part of the open book, including its cover over other books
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
