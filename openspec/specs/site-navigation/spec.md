# site-navigation Specification

## Purpose
Defines the page frame shared by every section: the profile header with its social links and certification badges, the section tabs, and the scroll-to-top button.

## Requirements

### Requirement: Profile header
The site SHALL show a header above every section with the profile picture, name and professional title.

#### Scenario: Header stays across sections
- **WHEN** the visitor switches to any section
- **THEN** the header with picture, name and title is still displayed above it

### Requirement: Social links
The header SHALL link to the owner's LinkedIn, GitHub and ORCID profiles, each opening in a new tab.

#### Scenario: Open a social profile
- **WHEN** the visitor activates a social icon
- **THEN** the matching profile opens in a new tab on the first click or tap

### Requirement: Certification badge stacks
The header SHALL show the certification badges grouped in overlapping stacks, each badge linking to its public credential in a new tab.

#### Scenario: Expand and open on desktop
- **WHEN** the visitor hovers a stack on a viewport of 768px or wider
- **THEN** the badges of that stack spread out
- **AND** clicking a badge opens its credential in a new tab

#### Scenario: First tap on mobile
- **WHEN** the visitor taps a badge of a collapsed stack on a viewport narrower than 768px
- **THEN** the stack expands and no credential opens

#### Scenario: Second tap on mobile
- **WHEN** the visitor taps a badge of an already expanded stack on a viewport narrower than 768px
- **THEN** the credential of that badge opens in a new tab

### Requirement: Section tabs
The site SHALL organise its content in tabs, in this order: About me, Projects, Achievements, Resume, Research, Bookshelf. Only the selected section SHALL be displayed.

#### Scenario: Initial section
- **WHEN** the visitor opens the site
- **THEN** the About me section is selected

#### Scenario: Switch section
- **WHEN** the visitor selects another tab
- **THEN** that section replaces the previous one without a page load

#### Scenario: Tabs do not fit the width
- **WHEN** the tabs are wider than the available space
- **THEN** the visitor can scroll the tab bar to reach every tab

### Requirement: Scroll to top
The site SHALL offer a fixed button that returns the visitor to the top of the page.

#### Scenario: Return to top
- **WHEN** the visitor has scrolled down and activates the button
- **THEN** the page scrolls smoothly to the top
- **AND** the button is hidden once the page is within 10% of the viewport height from the top
