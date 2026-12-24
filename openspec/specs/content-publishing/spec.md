# content-publishing Specification

## Purpose
Defines how portfolio content is maintained and how the site reaches visitors.

## Requirements

### Requirement: Content separate from code
The header texts, photo, profile links and badges, section titles shared with the CV, introduction, displayed contact email, experience, education, languages, projects, achievements, publications, books, CV-only content and CV file name SHALL come from a single content file, `src/assets/data.json`.

#### Scenario: Add an entry
- **WHEN** an entry that uses existing technologies and topics is added to the content file with its media
- **THEN** it appears in its section without changing any component

#### Scenario: Update the CV
- **WHEN** the content file changes and the site is built
- **THEN** the published CV shows the new content

#### Scenario: CV too long
- **WHEN** the content doesn't fit on the CV's page
- **THEN** the build fails

### Requirement: Lightweight images
The images of projects, achievements and books SHALL be WebP files within the maximum width and weight set for their section.

#### Scenario: Heavy image
- **WHEN** an image in another format, too wide or too heavy is added to one of those sections
- **THEN** the checks fail

### Requirement: Automatic publishing
The site SHALL be checked (formatting, lint, types and browser tests) and built for every pull request, and published to GitHub Pages for every push to `main` that passes.

#### Scenario: Merge to main
- **WHEN** a commit reaches `main` and the checks and build succeed
- **THEN** the site is published to GitHub Pages

#### Scenario: Pull request
- **WHEN** a pull request is opened or updated
- **THEN** the site is checked and built, and not published

#### Scenario: Failed check
- **WHEN** a check or the build fails on `main`
- **THEN** the published site does not change
