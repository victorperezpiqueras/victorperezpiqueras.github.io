# content-publishing Specification

## Purpose
Defines how portfolio content is maintained and how the site reaches visitors.

## Requirements

### Requirement: Content separate from code
The header texts and badges, introduction, displayed contact email, experience, education, languages, projects, achievements, publications, books and CV file name SHALL come from a single content file, `src/assets/data.json`.

#### Scenario: Add an entry
- **WHEN** an entry that uses existing technologies and topics is added to the content file with its media
- **THEN** it appears in its section without changing any component

### Requirement: Automatic publishing
The site SHALL be built for every pull request to `main` and published to GitHub Pages for every push to `main`.

#### Scenario: Merge to main
- **WHEN** a commit reaches `main` and the build succeeds
- **THEN** the site is published to GitHub Pages

#### Scenario: Pull request
- **WHEN** a pull request targets `main`
- **THEN** the site is built and not published
