# resume Specification

## Purpose
Defines what the CV contains and how visitors open it from the page header.

## Requirements

### Requirement: Open the CV in a new tab
The header SHALL offer a button that opens the CV, a PDF, in a new tab, in every section and on every screen size.

#### Scenario: Open
- **WHEN** the visitor activates the button
- **THEN** the CV opens in a new tab

### Requirement: CV generated from the site's content
The CV SHALL be a single A4 page generated from the content file, with no text of its own other than dates and the word for honours, and with the same photo as the website. It SHALL show the name, title, contact links, introduction, jobs, skills, certifications, education and awards. Its text SHALL be selectable and read in the order of the page.

#### Scenario: Job in the CV
- **WHEN** the CV is generated
- **THEN** every job except internships is listed newest first, with its position, company, dates and highlights

#### Scenario: Shorter highlights
- **WHEN** a job has a CV version of its highlights
- **THEN** the CV shows that version, and the website shows the full one

#### Scenario: Contact links
- **WHEN** the reader activates the email, GitHub or LinkedIn link in the CV
- **THEN** a message to that address or that profile opens
