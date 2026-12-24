# site-navigation Specification

## Purpose
Defines the page frame shared by every section: the profile header with its contact button, social links and certification badges, the section tabs (a bottom bar on phones), and the scroll-to-top button.

## Requirements

### Requirement: Profile header
The site SHALL show a header above every section with the profile picture, name and professional title.

#### Scenario: Header stays across sections
- **WHEN** the visitor switches to any section
- **THEN** the header with picture, name and title is still displayed above it

### Requirement: Compact header
The header SHALL be shown in full, with the social links and certification badges, in the About me section, and in a compact form without them in every other section.

#### Scenario: Leave About me
- **WHEN** the visitor switches from About me to another section
- **THEN** the header shows only the picture, name, title, and the CV and contact controls

#### Scenario: Content starts high on a phone
- **WHEN** a section other than About me is open on a 375x812 viewport
- **THEN** its content starts in the top third of the screen

### Requirement: Contact button
The header SHALL offer, in every section, a button that starts an email to the owner's address.

#### Scenario: Contact
- **WHEN** the visitor activates the contact button
- **THEN** an email addressed to the contact email in the content file is started

### Requirement: Social links
The full header SHALL link to the owner's LinkedIn, GitHub and ORCID profiles, each opening in a new tab.

#### Scenario: Open a social profile
- **WHEN** the visitor activates a social icon
- **THEN** the matching profile opens in a new tab on the first click or tap

### Requirement: Certification badge stacks
The full header SHALL show the certification badges grouped in stacks, each badge linking to its public credential in a new tab.

#### Scenario: Stacks at rest
- **WHEN** the visitor is not interacting with a stack
- **THEN** its badges overlap, and each badge sits slightly higher than the one before it

#### Scenario: Expand and open with a mouse or keyboard
- **WHEN** the visitor hovers a stack or moves the keyboard focus into it
- **THEN** the badges of that stack spread out and grow, the hovered one the most, without moving the content below the header
- **AND** activating a badge opens its credential in a new tab

#### Scenario: Expand and open on touch
- **WHEN** the visitor taps a stack that is not expanded
- **THEN** it expands as on hover, and no credential opens
- **AND** tapping a badge of the expanded stack opens its credential in a new tab

#### Scenario: Close on touch
- **WHEN** the visitor taps outside an expanded stack
- **THEN** the stack returns to rest

### Requirement: Section tabs
The site SHALL organise its content in tabs, in this order: About me, Projects, Achievements, Research, Bookshelf. Only the selected section SHALL be displayed.

#### Scenario: Initial section
- **WHEN** the visitor opens the site without a section in the address
- **THEN** the About me section is selected

#### Scenario: Switch section
- **WHEN** the visitor selects another tab
- **THEN** that section replaces the previous one without a page load

#### Scenario: Switch section after scrolling down
- **WHEN** the visitor has scrolled down and selects another tab by mouse, touch or keyboard
- **THEN** the page is shown from the top at once, without a scroll animation
- **AND** the keyboard focus stays on the selected tab

#### Scenario: Tabs on a wide screen
- **WHEN** the visitor scrolls down on a viewport of 768px or wider
- **THEN** the tabs stay visible at the top of the screen

#### Scenario: Switch section with the keyboard
- **WHEN** a tab has focus and the visitor presses the left or right arrow, Home or End
- **THEN** the previous, next, first or last section is selected

### Requirement: Bottom bar on phones
On viewports narrower than 768px the tabs SHALL be shown in a bar fixed to the bottom of the screen, with every tab visible without scrolling.

#### Scenario: Every tab is visible
- **WHEN** the site is open on a viewport 320px wide or wider, but narrower than 768px
- **THEN** all the tabs are fully visible, each with an icon and a label

#### Scenario: Enlarged text
- **WHEN** the visitor's text size is 200% and the tabs do not fit in one row
- **THEN** they wrap onto further rows, with their labels complete

#### Scenario: Nothing is hidden behind the bar
- **WHEN** the visitor reaches the end of a section
- **THEN** its content, the scroll-to-top button and any confirmation message are above the bar
- **AND** the tabs are clear of the phone's home bar and notch

### Requirement: Linkable sections
Each section SHALL have its own address, so it can be shared and survives a reload.

#### Scenario: Open a section link
- **WHEN** the visitor opens the site with `#research` in the address
- **THEN** the Research section is selected

#### Scenario: Former Resume address
- **WHEN** the visitor opens the site with `#resume` in the address
- **THEN** the About me section is selected

#### Scenario: Unknown section
- **WHEN** the address names a section that does not exist
- **THEN** the About me section is selected

### Requirement: Skip to content
The site SHALL offer keyboard users a link, shown on focus, that skips the header and tabs.

#### Scenario: Skip from any section
- **WHEN** the visitor activates "Skip to content" in any section
- **THEN** focus moves to the content and the current section stays selected

### Requirement: Scroll to top
The site SHALL offer a fixed button that returns the visitor to the top of the page.

#### Scenario: Return to top
- **WHEN** the visitor has scrolled down and activates the button
- **THEN** the page scrolls smoothly to the top
- **AND** the button is hidden once the page is within 25% of the viewport height from the top
