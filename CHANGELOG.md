# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [7.6.0] - 2026-12-29
### Changed
- Ignore Exif orientation in AVIF, HEIC and HEIF images.
  Only `irot` and `imir` determine `orientation`.
- Publish to npm with provenance.

### Fixed
- Fixed a regression in 7.5.0 that prevented reading dimensions
  of some tiled AVIF and HEIC images, #89.
- Fixed incorrect orientation values for rotated AVIF, HEIC and HEIF images.


## [7.5.0] - 2026-10-26
### Security
- Fixed possible high CPU/memory usage in JPEG, WebP, AVIF and SVG parsers.

### Changed
- Rewrote all parsers as shared FSMs.
- Removed `stream-parser` dependency.
- Added limits on image variants and item locations in the AVIF parser.


## [7.4.0] - 2026-08-14
### Security
- Fixed possible DoS in SVG parser.

### Changed
- Improved SVG header parsing.
- SVG header is now searched in the first 10K only.


## [7.3.0] - 2026-05-03
### Fixed
- Fixed `.readXXX()` helpers in sync parsers.
- Improved BMP format handling, #77.
- Ensure width/height are positive.
- Fixed max redirects handling, #81.
- Fixed webp sync parser (adjust to streamed version).
- Add bounds check to sync ICO parser.


## [7.2.3] - 2022-01-27
### Fixed
- Fix `Error` extend in FF, #71.


## [7.2.2] - 2021-10-12
### Fixed
- Skip invalid chunks in JPEG parser instead of stopping, so some broken images can still be parsed, #68.
- Better error handling when server redirects to utf8-encoded internationalized domain name.


## [7.2.1] - 2021-06-07
### Fixed
- Fix hanging of HTTP request when server returns JSON or XML, #62.


## [7.2.0] - 2021-06-03
### Changed
- SVG embedded in HTML is no longer recognized as SVG image, #60.

### Fixed
- Allow XML namespaces in SVG images, #61.


## [7.1.1] - 2021-05-27
### Fixed
- Allow byte order mark at the start of SVG, #57.


## [7.1.0] - 2021-04-15
### Fixed
- Fix options merge, when property value is class (switched from `deepmerge` to
  `lodash.merge`), #53.


## [7.0.1] - 2021-03-18
### Fixed
- Fix crash in async SVG parser, #52.


## [7.0.0] - 2021-03-11
### Added
- Add AVIF/HEIC/HEIF support.
- Add orientation info.


## [6.0.0] - 2020-11-04
### Added
- Add support for `.ico` files.

### Changed
- node.js v10+ required.
- Drop callbacks support.
- Drop legacy call support (URL in `options`).
- Input stream will now be closed by default.
- Use `needle` instead of outdated `request` (options names are different).
- Rewrite tests to async/await.
- Deps bump & cleanup.


## [5.0.0] - 2019-09-14
### Changed
- Drop `any-promise`, use native, #32.


## [4.1.1] - 2019-07-11
### Fixed
- Fix streams unpipe (after 4.1.0 changes), #34.


## [4.1.0] - 2019-07-09
### Changed
- Deps bump.
- Update Travis-CI node versions to actual.

### Fixed
- Fix content ungzip from misconfigured servers, #31.


## [4.0.1] - 2019-07-08
### Fixed
- Fix regexp to ignore SVG `stroke-width` attr, #33.


## [4.0.0] - 2018-03-05
### Changed
- Roll back `got` -> `request`, see #16.
- Default timeout 30s -> 60s.

### Fixed
- Fix padding parse in jpeg, #20.


## [3.2.0] - 2017-11-22
### Changed
- Roll back `got` to 6.x due serious regressions, see #16.
  Next attempt will be switching to `request` and releasing 4.0.0.


## [3.1.0] - 2017-06-08
### Changed
- Maintenance, deps bump. `got` 6.x -> 7.x. `got` timeouts may work a bit
  different but should affect result.


## [3.0.0] - 2016-12-02
### Changed
- Rewrite internals to `Promise`.
- Separate options from url for http probe (old signature still supported
  for compatibility).
- `err.status` -> `err.statusCode`
- remove `{ rejectUnauthorized: false }` from defaults.
- User-Agent string update.
- Replaced `request` dependency with `got` (read options description in doc).
- Retry requests on network fail.
- Switched from `readable-stream` to native `stream` (node 4+ has normal Stream3).
- Proper class for errors.


## [2.2.0] - 2016-10-26
### Added
- Add `.url` with actual image address (after redirects) for remotes.


## [2.1.1] - 2016-08-25
### Added
- Add default user agent to http requests (if not set by options), #8.


## [2.1.0] - 2016-07-14
### Changed
- Internal parsers api cleanup - switch from callbacks to events.

### Fixed
- Fixed "write after end" error under heavy load.


## [2.0.1] - 2016-07-01
### Fixed
- Fixed bug in streams cleanup condition.


## [2.0.0] - 2016-06-25
### Added
- SVG support
- Return dimention units ('px' everywhere except SVG)
### Changed
- width/height now can be float (with fractional part)


## [1.2.1] - 2016-05-30
### Fixed
- Stream: posponed callback to avoid possible races on forced stream close.


## [1.2.0] - 2016-05-28
### Added
- Added `.sync.probe()` method.
- 100% tests coverage.

### Changed
- Splited to separate files (simplify browserification).
- Faster return on positive result & faster resource release.

### Fixed
- Fix stream error handling.


## [1.1.0] - 2016-05-25
### Added
- Added promise support.

### Changed
- Use `readable-stream` instead of `stream`.
- Reorganised internal files structure & tests.


## [1.0.6] - 2016-04-13
### Fixed
- Fixed parser crashes on zero length data & offsets.


## [1.0.5] - 2015-12-15
### Changed
- Increased http request timeout to 30 seconds.
- Don't check SSL sertificates.


## [1.0.4] - 2015-09-22
### Fixed
- Fixed crash on empty JPEG markers.


## [1.0.3] - 2015-09-19
### Fixed
- Fixed catch internal exceptions from `request`.


## [1.0.2] - 2015-09-16
### Added
- Added `ECONTENT` error code for parse errors.


## [1.0.1] - 2015-09-14
### Added
- Return image length when possible.
- Support URLs in dev helper script.


## [1.0.0] - 2015-09-12
### Added
- First release.


[7.6.0]: https://github.com/nodeca/probe-image-size/compare/7.5.0...7.6.0
[7.5.0]: https://github.com/nodeca/probe-image-size/compare/7.4.0...7.5.0
[7.4.0]: https://github.com/nodeca/probe-image-size/compare/7.3.0...7.4.0
[7.3.0]: https://github.com/nodeca/probe-image-size/compare/7.2.3...7.3.0
[7.2.3]: https://github.com/nodeca/probe-image-size/compare/7.2.2...7.2.3
[7.2.2]: https://github.com/nodeca/probe-image-size/compare/7.2.1...7.2.2
[7.2.1]: https://github.com/nodeca/probe-image-size/compare/7.2.0...7.2.1
[7.2.0]: https://github.com/nodeca/probe-image-size/compare/7.1.1...7.2.0
[7.1.1]: https://github.com/nodeca/probe-image-size/compare/7.1.0...7.1.1
[7.1.0]: https://github.com/nodeca/probe-image-size/compare/7.0.1...7.1.0
[7.0.1]: https://github.com/nodeca/probe-image-size/compare/7.0.0...7.0.1
[7.0.0]: https://github.com/nodeca/probe-image-size/compare/6.0.0...7.0.0
[6.0.0]: https://github.com/nodeca/probe-image-size/compare/5.0.0...6.0.0
[5.0.0]: https://github.com/nodeca/probe-image-size/compare/4.1.1...5.0.0
[4.1.1]: https://github.com/nodeca/probe-image-size/compare/4.1.0...4.1.1
[4.1.0]: https://github.com/nodeca/probe-image-size/compare/4.0.1...4.1.0
[4.0.1]: https://github.com/nodeca/probe-image-size/compare/4.0.0...4.0.1
[4.0.0]: https://github.com/nodeca/probe-image-size/compare/3.2.0...4.0.0
[3.2.0]: https://github.com/nodeca/probe-image-size/compare/3.1.0...3.2.0
[3.1.0]: https://github.com/nodeca/probe-image-size/compare/3.0.0...3.1.0
[3.0.0]: https://github.com/nodeca/probe-image-size/compare/2.2.0...3.0.0
[2.2.0]: https://github.com/nodeca/probe-image-size/compare/2.1.1...2.2.0
[2.1.1]: https://github.com/nodeca/probe-image-size/compare/2.1.0...2.1.1
[2.1.0]: https://github.com/nodeca/probe-image-size/compare/2.0.1...2.1.0
[2.0.1]: https://github.com/nodeca/probe-image-size/compare/2.0.0...2.0.1
[2.0.0]: https://github.com/nodeca/probe-image-size/compare/1.2.1...2.0.0
[1.2.1]: https://github.com/nodeca/probe-image-size/compare/1.2.0...1.2.1
[1.2.0]: https://github.com/nodeca/probe-image-size/compare/1.1.0...1.2.0
[1.1.0]: https://github.com/nodeca/probe-image-size/compare/1.0.6...1.1.0
[1.0.6]: https://github.com/nodeca/probe-image-size/compare/1.0.5...1.0.6
[1.0.5]: https://github.com/nodeca/probe-image-size/compare/1.0.4...1.0.5
[1.0.4]: https://github.com/nodeca/probe-image-size/compare/1.0.3...1.0.4
[1.0.3]: https://github.com/nodeca/probe-image-size/compare/1.0.2...1.0.3
[1.0.2]: https://github.com/nodeca/probe-image-size/compare/1.0.1...1.0.2
[1.0.1]: https://github.com/nodeca/probe-image-size/compare/1.0.0...1.0.1
[1.0.0]: https://github.com/nodeca/probe-image-size/releases/tag/1.0.0
