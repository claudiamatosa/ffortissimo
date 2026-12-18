# Working offline

Once opened, the app works without a connection: a service worker keeps its files, and the large ones (the audio runtime and the PDF reader) the first time they are used.

A new version is fetched by itself whenever the app opens or the connection comes back, and is used the next time the app opens. "Check for updates" in Settings looks for one at once and opens it.
