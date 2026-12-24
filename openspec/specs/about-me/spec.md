# about-me Specification

## Purpose
Defines the About me section: introduction, contact details, education, languages, career progress bar and professional experience.

## Requirements

### Requirement: Collapsible introduction
The section SHALL show the introduction paragraphs in a card that the visitor can collapse and expand, expanded by default.

#### Scenario: Toggle the introduction
- **WHEN** the visitor activates the introduction card
- **THEN** its paragraphs are hidden if they were visible, and shown if they were hidden

### Requirement: Contact email
The section SHALL show the contact email as a mail link with a control to copy it.

#### Scenario: Write an email
- **WHEN** the visitor activates the email address
- **THEN** their mail client opens a message to that address

#### Scenario: Copy the email
- **WHEN** the visitor activates the copy control
- **THEN** the address is copied to the clipboard
- **AND** a confirmation message is shown and disappears after about 2 seconds

### Requirement: Education timeline
The section SHALL list education entries newest first, each with course, institution, start and end years, description and an icon for its level (bachelor, master or PhD).

#### Scenario: Education order
- **WHEN** the section is displayed
- **THEN** the most recent education entry is first

### Requirement: Language skills
The section SHALL list each language with its description and a rating out of five stars, supporting half stars.

#### Scenario: Half-star rating
- **WHEN** a language has level 3.5
- **THEN** three full stars, one half star and one empty star are shown

### Requirement: Career progress bar
The section SHALL show a bar in which each role takes a width proportional to its duration, with an icon for its type. Flags SHALL mark the accumulated years at a regular step, up to the next flag to reach. The step SHALL be the smallest of 1 or 2 years that gives at most 8 flags, or 5 years if neither does.

#### Scenario: Inspect a role
- **WHEN** the visitor hovers a role with a mouse, focuses it with the keyboard, or taps it on a touch screen
- **THEN** a tooltip shows the position, its dates and its duration in years and months
- **AND** the role stands out from the others until the tooltip closes

#### Scenario: Short role
- **WHEN** a role is too short for its name to fit in the bar
- **THEN** its whole icon is still shown, on phones and on desktop

#### Scenario: Few years of experience
- **WHEN** the bar covers 7 years
- **THEN** there is a flag for each year from 1 to 7

#### Scenario: Many years of experience
- **WHEN** the bar covers 12 years
- **THEN** the flags mark years 2, 4, 6, 8, 10 and 12

#### Scenario: More flags than a step of 2 allows
- **WHEN** the bar covers 20 years
- **THEN** the flags mark years 5, 10, 15 and 20

#### Scenario: Inspect a year flag
- **WHEN** the visitor hovers or taps a flag
- **THEN** a tooltip shows the number of years it marks

#### Scenario: Consecutive entries of the same role
- **WHEN** two consecutive entries have the same short position
- **THEN** they are merged into one segment with their combined duration

#### Scenario: Role without an end date
- **WHEN** a role has no end date
- **THEN** its duration is counted up to the current date

### Requirement: Professional experience timeline
The section SHALL list professional experience newest first, each role with company, dates, position, a list of highlights, an icon for its type and its technology badges.

#### Scenario: Current role
- **WHEN** a role has no end date
- **THEN** its dates are shown as the start month and year followed by "Present"

#### Scenario: Several roles in one entry
- **WHEN** an experience entry contains more than one role
- **THEN** the company is shown once, with its roles listed under it newest first
