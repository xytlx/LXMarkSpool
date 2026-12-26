# LXMarkSpool · 旧截图分步标注器

**0.1.0** · Make a numbered guide from screenshots you already have. Edit offline in a desktop browser. The three sample pages illustrate how to mark a route, move a step and export a guide.

## Start in three steps

1. Save **LXMarkSpool.html** and double-click it in Chrome or Edge. There is no installer or server. The top bar switches between English and 简体中文.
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

## 中文使用说明

1. 保存 **LXMarkSpool.html**，双击用桌面版 Chrome 或 Edge 打开。无需安装、联网或启动服务器。首次为英文，点击右上角「简体中文」即时切换。只有明确选择的语言会在本机保存。偏好无效时回退英文，存储受限时仅本次有效。
2. 拖入已有 PNG 或 JPEG。首次成功导入会替换三页示例，后续导入追加到末尾。用「步骤」点击目标，在右侧填写说明。拖动底部页面或右侧标注，也可用移动按钮调序。编号按页面顺序和页内步骤顺序连续更新。
3. 点「导出」，在浏览器下载记录中查看结果。可选当前页 PNG、全部页面 PNG 压缩包，或含全部图片和说明的可打印离线 HTML。**关闭或刷新前请先导出**。导出文件无法恢复编辑历史。

「箭头」支持点击和拖绘。「文字」直接印在图片上，步骤说明只出现在离线步骤页。「遮挡」用于拖出实心黑块，请覆盖隐私区域并留足余量。「选择」可移动标注或拖动箭头与黑块端点。右侧可改颜色、大小、内容或删除。导入和删页也能撤销。点击缩放比例可适应窗口。

图片会按解码后的尺寸在白底重新绘制，去掉来源元数据、文件名和透明背景。原文件保持不变。遮挡只覆盖选定区域的像素。分享前请放大核对所有图片，另查文字说明和其他页面是否泄露信息。工具不会自动识别隐私。

单图上限为 16 MiB、1600 万像素、单边 8192 像素。整组最多 24 页、4800 万像素。每页最多 100 个标注。最多保留 60 次撤销，图片占用较大时会提早释放旧记录。异常文件会跳过，内存不足时可分批处理。

按 Tab 聚焦画布，回车在中心放置标注。方向键移动，Shift 加方向键调整箭头或黑块端点。Delete 删除标注，Esc 取消拖动或退出输入框。在输入框外，Ctrl 或 Command 加 Z 撤销，加 Shift 重做。

## Files and verification

**LXMarkSpool-Source.zip** contains the source, tests and license. **SHA256SUMS.txt** covers the app and the source archive. The app itself needs only the HTML file. To revert to an earlier copy, keep the old HTML and open it separately. Export the active session first.

[Tests](docs/testing.md) · [Rights and privacy](RIGHTS.md) · [MIT License](LICENSE)
