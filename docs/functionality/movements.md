# Movements

Pieces in several movements keep them, when the original marks them: each movement starts on a new line, in its own key, under its name or number when there is one. The headings show in Practice and in Arrange.

In MusicXML they are found from final bar lines, headings and new keys. In a typeset PDF, they are also found from the words printed above each line, which homr-web reads with the music, and from how the page is laid out: a line that starts further in than the others, or with more space above it, after a double bar line. The name of the piece and the composer are filled in from the words above the first line, unless they were typed in already.

Pictures and scanned PDFs have no words to read, so homr-web cuts out the strips where a heading may be printed: above the first line of each page, above an indented line and above a line with more space above it. Tesseract.js reads them once homr-web has finished and its memory is freed, and the same rules then apply. Heading sizes aren't compared for pictures, as only some of their words are read. The English data has no accents, so a name such as "Händel" may be left out of the composer.

Text recognition downloads about 7 MB from this site the first time a picture or a scan has strips to read, and is kept for offline use. Typeset PDFs and MusicXML never download it.

The test PDFs that fit in 10 minutes are checked in `src/core/sheet/readings.test.ts`, against what each prints, and so are pictures of three of them, drawn from the PDFs without their words.
