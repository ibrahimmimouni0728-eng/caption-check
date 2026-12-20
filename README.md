# Caption Check

A small, offline SRT checker for video editors. It reports malformed timestamps, zero or negative cue lengths, cue order and overlap, missing cue text, and configurable reading-speed and line-length warnings. Works with Arabic and other UTF-8 subtitles. Nothing is sent to a server.

## Use it

Download or clone this repository and open `index.html` in your browser. Open an SRT or paste its text. Results show the corresponding line number. The default 20 characters/second and 42 characters/line are editorial warnings, not platform rules.

## Test it

Run `node test.js` in the repository. No dependencies or installation needed.

## Scope

Supports UTF-8 SRT with comma milliseconds. Counts Unicode code points, so some combining characters count separately. It does not repair files, check speech alignment, or guarantee platform acceptance.

Licensed under MIT.

