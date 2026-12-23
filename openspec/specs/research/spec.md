# research Specification

## Purpose
Defines the Research section: the list of academic publications.

## Requirements

### Requirement: Publication list
The section SHALL list published research newest first, each with title, authors, venue, year and a label for its type (journal, conference or thesis). Types SHALL be visually distinguishable from each other.

#### Scenario: Publication order
- **WHEN** a publication is added at the end of the research list in the content file
- **THEN** it is displayed first

#### Scenario: Unpublished work
- **WHEN** a research entry is marked as not published
- **THEN** it is not displayed

### Requirement: Publication link
A publication with a link SHALL open it in a new tab.

#### Scenario: Open a publication
- **WHEN** the visitor activates a publication that has a link
- **THEN** the link opens in a new tab
