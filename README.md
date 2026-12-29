# LXMarkSpool

**0.1.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


**0.1.1** · Make a numbered guide from screenshots you already have. Edit offline in a desktop browser. The three sample pages illustrate how to mark a route, move a step and export a guide.

[**Download LXMarkSpool.html**](https://github.com/xytlx/LXMarkSpool/releases/latest/download/LXMarkSpool.html) · [All downloads](https://github.com/xytlx/LXMarkSpool/releases/latest) · [Chinese guide](README.zh-CN.md)

![English workspace with the built-in example](docs/preview.png)

## Start in three steps

1. Save **LXMarkSpool.html** and double-click it in Chrome or Edge. There is no installer or server. The top bar switches between English and Simplified Chinese.
2. Drop PNG or JPEG files onto the window. The first successful import replaces the sample. Later imports append pages. Choose **Step** and click each target. Type a caption in the right panel. Drag page thumbnails or annotation rows to reorder them, or use their move buttons. Numbers follow page order, then step order within each page.
3. Choose **Export** and check your browser's downloads. **Current page** produces a PNG, **All pages** produces one ZIP of numbered PNGs, and **Offline guide** produces a single printable HTML document with the flattened images and step captions. Export before closing or reloading. There is no editable project file.

### Editing and privacy

- Use **Arrow** to click a target or drag from tail to tip. **Text** puts short labels directly on images. **Step** captions are separate text in the guide only.
- Use **Redact** to drag a black rectangle beyond all edges of a private area. **Select** moves marks and adjusts arrow or rectangle endpoints. Use the right panel to edit, reorder or delete a mark. Undo and redo also work for import and page removal.
- Check every page at full size before sharing. Redaction covers pixels only. Remove any sensitive text from captions, other pages and visible parts of the image. There is no automatic detection. The app leaves your original files unchanged.
- Exports are rendered anew on white at the decoded dimensions. The app discards input metadata, original filenames, transparent backgrounds and editing history. Exported images always use PNG. The guide has no scripts.
- Only an explicit language selection is stored locally. A fresh or invalid preference starts in English. If browser storage is blocked, the selection applies to the current tab. Local-file preferences may change when the file is moved or opened in another browser.

### Limits and shortcuts

Use still PNG and common JPEG files. Each file can be up to 16 MiB, 16 million pixels and 8192 pixels on either side. A set can contain up to 24 pages and 48 million pixels. Each page supports 100 marks. The session keeps up to 60 undo states and may discard older states earlier to limit memory. Invalid files are skipped. Try smaller batches on low-memory devices.

Tab to the canvas and press Enter to place the current drawing tool at the center. Arrow keys move the selected mark. Shift with arrows adjusts the second endpoint of an arrow or redaction. Delete removes a selected mark. Escape cancels a drag or leaves the caption field. Outside a text field, Ctrl or Command with Z undoes an edit. Add Shift to redo. Click the zoom percentage to fit the image.

## Files and verification

**LXMarkSpool-Source.zip** contains the source, tests and license. **SHA256SUMS.txt** covers the app and the source archive. The app itself needs only the HTML file. To revert to an earlier copy, keep the old HTML and open it separately. Export the active session first.

[Tests](docs/testing.md) · [Rights and privacy](RIGHTS.md) · [MIT License](LICENSE)
