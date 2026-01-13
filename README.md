The Podcast player application utilizes the back-end written Express (server.js). It uses the app.get() function to define routes that handle HTTP GET requests.
The front end uses the Await Fetch method to create a call to the back-end server.

The Front End application (script.js):
The Desktop version of the app is one-page - it has three containers on the same page - the biggest container (leftmost) is for Podcasts and user-selected Episodes.
The smaller (upper rightmost) container is a podcast player with timers and play controls.
The smaller (lower rightmost) container is a episode queue container that hold user-selected episodes.

The application is mobile-aware. On mobile devices there are two pages:
- Podcast/Episode search page
- Player and Episode queue page

Styling and animations are implemented with CSS classes.

All the application logic has been implemented with JavaScript.


Some other details and small notes on sources:

Used the https://podcastindex.org/ online resource for podcasts, which available for free, for any use. This is a free system whose goal is to preserve the free podcasting system.

Authentication details (+code) were taken from here
https://podcastindex-org.github.io/docs-api/#overview--authentication-details

JSON-files are downloaded from the following link:
https://github.com/Podcastindex-org/docs-api/tree/master/Postman%20Docs

Fonts were taken from this link:
https://fonts.google.com/

Considered the following patterns, but decided to stay with a solid color:
https://heropatterns.com/

I took the microphone-alt icon from the fontawesome.com:
https://fontawesome.com/v5/icons/categories/audio-video

Utilized a BLISK - a cross-device testing tool for checking the looks of the layout on different mobile devices. BLISK is a better tool than only DEV Tools alone integrated in a browser for device emulation. It comes a browser with integrated DEV Tools.
https://blisk.io/

Used the CopePen online resource to display and copy the icon image - two sizes 512x512 and 192x192:
https://codepen.io/

Copied and pasted in Photopea (https://www.photopea.com/) to scale icons for required dimensions and save the icons as PNG







