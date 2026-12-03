# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.0] - 2026-12-03

### Added

- First version of the Immergas Dominus integration, created from the Gladys JavaScript template.
- Boiler device (room, hot water and outdoor temperatures, heating and hot water targets, fault code) read through the Dominus Wi-Fi module.
- Scene triggers (boiler fault, fault cleared, mode changed), scene actions (set the mode, set the hot water target, read now) and a dashboard widget.
- Descriptions and texts in English, French, German and Spanish.

### Fixed

- The `host` and `mac` configuration fields use the `string` type (`text` is not a valid type, the store refused the manifest).

### Removed

- The template demo devices, the Open-Meteo example and their tests.

[Unreleased]: https://github.com/gboulvin/gladys-immergas-dominus/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/gboulvin/gladys-immergas-dominus/releases/tag/v1.1.0
