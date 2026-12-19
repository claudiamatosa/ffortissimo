# Movements

Pieces in several movements keep them, when the original marks them: each movement starts on a new line, in its own key, under its name or number when there is one. The headings show in Practice and in Arrange.

In MusicXML they are found from final bar lines, headings and new keys. In a typeset PDF, they are also found from the words printed above each line, which homr-web reads with the music, and from how the page is laid out: a line that starts further in than the others, or with more space above it, after a double bar line. The name of the piece and the composer are filled in from the words above the first line, unless they were typed in already.

The test PDFs that fit in 10 minutes are checked in `src/core/sheet/readings.test.ts`, against what each prints. Pictures and scans come next.
