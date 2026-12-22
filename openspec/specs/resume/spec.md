# resume Specification

## Purpose
Defines the Resume section, where visitors read and download the CV.

## Requirements

### Requirement: Download the CV
The section SHALL offer a button that downloads the CV as a PDF on every screen size.

#### Scenario: Download
- **WHEN** the visitor activates the download button
- **THEN** the CV is downloaded as a PDF file

### Requirement: Open the CV in a new tab
The section SHALL offer a control that opens the CV in a new tab on every screen size.

#### Scenario: Open
- **WHEN** the visitor activates the control
- **THEN** the CV opens in a new tab

### Requirement: Read the CV in the page
The section SHALL embed the CV on viewports of 768px or wider.

#### Scenario: Desktop
- **WHEN** the section is opened on a viewport of 768px or wider
- **THEN** the CV is readable inside the page

#### Scenario: Mobile
- **WHEN** the section is opened on a viewport narrower than 768px
- **THEN** only the download and new-tab controls are shown
