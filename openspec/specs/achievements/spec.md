# achievements Specification

## Purpose
Defines the Achievements section: the gallery of awards, certifications and milestones.

## Requirements

### Requirement: Achievement gallery
The section SHALL show one card per achievement, newest first, with its image and title.

#### Scenario: Achievement order
- **WHEN** an achievement is added at the end of the achievement list in the content file
- **THEN** its card is displayed first

#### Scenario: Image proportions
- **WHEN** an achievement image is square or taller than wide
- **THEN** the whole image is shown without cropping
- **AND** wider images fill the frame

#### Scenario: Card width
- **WHEN** the gallery is displayed at any width
- **THEN** every card fills its column, whatever the length of its title

#### Scenario: Image loading
- **WHEN** an achievement image has not loaded yet
- **THEN** a loading spinner is shown in its place

### Requirement: Achievement link
An achievement with a link SHALL open it in a new tab, and one without a link SHALL be shown as plain, non-interactive content.

#### Scenario: Open an achievement
- **WHEN** the visitor activates the image of an achievement that has a link
- **THEN** the link opens in a new tab

#### Scenario: Achievement without a link
- **WHEN** the visitor activates the image of an achievement without a link
- **THEN** nothing opens
