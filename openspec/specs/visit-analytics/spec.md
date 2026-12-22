# visit-analytics Specification

## Purpose
Defines which visitor interactions are reported to Google Analytics, so the owner knows what visitors look at.

## Requirements

### Requirement: Navigation events
The site SHALL report an event with the section name when the visitor selects a section tab.

#### Scenario: Select a section
- **WHEN** the visitor selects the Projects tab
- **THEN** an "open from menu" event labelled "projects" is reported

### Requirement: Link events
The site SHALL report an event with the destination and the section it was opened from when the visitor opens a social profile, project, achievement, publication, book or certification badge.

#### Scenario: Open a project
- **WHEN** the visitor opens a project link
- **THEN** an event with the project link, labelled "projects", is reported

#### Scenario: Preview a project on touch
- **WHEN** a tap only plays or stops the demo of a project
- **THEN** no event is reported

#### Scenario: Show a book cover on touch
- **WHEN** a tap only shows the cover of a book
- **THEN** no event is reported

### Requirement: CV events
The site SHALL report an event when the visitor downloads the CV or opens it in a new tab.

#### Scenario: Download the CV
- **WHEN** the visitor activates the download button
- **THEN** a "download cv" event labelled "resume" is reported

#### Scenario: Open the CV in a new tab
- **WHEN** the visitor activates the control that opens the CV in a new tab
- **THEN** an "open cv in new tab" event labelled "resume" is reported
