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
The site SHALL report an event with the destination and the section it was opened from when the visitor opens a social profile, project, achievement, publication or book, and when they open a certification badge on a viewport of 768px or wider.

#### Scenario: Open a project
- **WHEN** the visitor opens a project link
- **THEN** an event with the project link, labelled "projects", is reported

#### Scenario: First tap on a project on mobile
- **WHEN** a tap only highlights a project card
- **THEN** no event is reported

### Requirement: CV download events
The site SHALL report an event when the visitor downloads the CV.

#### Scenario: Download the CV
- **WHEN** the visitor activates the download button
- **THEN** a "download cv" event labelled "resume" is reported
