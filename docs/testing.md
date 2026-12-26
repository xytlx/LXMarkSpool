# Verification for 0.1.0

No build step is required. Open the HTML file directly. For the optional browser suite, use a development environment with Node.js 24, Playwright 1.62.1 and an installed stable browser. The tests do not fetch dependencies. Make Playwright available to Node before running these commands from the source directory.

```powershell
$env:BROWSER = "msedge"
node tests/browser.cjs
$env:BROWSER = "chrome"
node tests/browser.cjs
```

Pass a path to the standalone HTML as the first argument to test a separate copy. Optionally set `EVIDENCE` to an existing empty folder outside the source tree for screenshots and sample downloads. Use a fresh folder for each run. The browser is launched headless with an offline context and a Chinese locale. All inputs are synthetic.

## Desktop checks

| Operating system | Browser | Evidence |
| --- | --- | --- |
| Windows 11 build 22631 | Edge 159.0.4402.78 | Offline local-file browser suite passed |
| Windows 11 build 22631 | Chrome 158.0.8127.108 | Offline local-file browser suite passed |
| macOS | Desktop browsers | Not tested |

- Start with the three-page example. Check English on first use, both languages, reload, invalid values, unavailable storage and state retained while editing. Inspect toolbar icons and page width at 1520×940, 1280×720, 1024×650 and 800×500. These are desktop window sizes.
- Import four PNGs, add twelve steps, move a page three times, reorder marks, verify numbering, undo and redo. Drag thumbnails and marks, edit captions, change styles, place arrows by click and drag, move text, adjust a mask, zoom, and use the keyboard.
- Download the actual PNG, archive and guide. Check PNG chunk types, boundaries and checksums, ZIP records and page count. Decode the masked page independently of the editor and compare all 4,050 target pixels with opaque black and an outside pixel with white. Check that source metadata, filenames, previous caption and embedded source bytes are absent. Inspect the guide for escaped text, ordered-list start values and all four images.
- Check empty-state recovery, file drop, an oversized image, a JPEG with a comment, mixed valid and invalid data, long and duplicate names, and the 24-page limit. The suite fails on web requests or console errors.

## Manual checks

Open the saved file in a new tab, select a sample page, zoom and inspect the target. Import a disposable image and compare the file with a clean copy after exporting. Open the downloaded guide offline and inspect every page at full size. Check the area around each redaction and read all step captions. A black rectangle protects only the pixels it covers.

The synthetic checks cover specific examples and selected limits. They are not a guarantee for malformed files, all image formats, browser extensions or device memory conditions. Script elapsed times are diagnostic only. No comparative user study or screen reader certification was performed.
