JOJIE & CLAUDENNE | WEDDING INVITATION

1. Extract the entire ZIP. Keep index.html, style.css, script.js, and images/ together.
2. Open index.html in Chrome, Edge, or Safari. Tap the three lines at the top-right to test the menu.
3. To preview beside the existing RSVP on GitHub Pages, put these files inside a separate invitation/ folder in the published site. Do not replace the existing index.html or RSVP scripts.

ADDING PHOTOS
Open index.html in VS Code and search for PHOTO SLOT. The filename appears in each nearby data-src attribute. Place the matching file in images/ and refresh. For example:
  Cover: images/hero.jpg
  First polaroid: images/invitation-polaroid.jpg
  Countdown background: images/countdown-background.jpg
  Gallery first tile: images/gallery-01.jpg
If your image is a PNG or uses a different filename, update data-src to the exact filename, extension, and letter case. For floral overlays and illustrations, use transparent PNG or WebP and update the extension. For non-decorative photos, update data-alt with a short description. If a photo is cropped too high or low, add style="--focal: 50% 30%" to that photo's div and adjust the second percentage.

CONNECTING YOUR EXISTING RSVP
Search for RSVP LINK in index.html. Paste the existing public RSVP URL between the quotes in data-rsvp-url="". If the existing RSVP is one folder above invitation/, its relative path could be ../index.html. The RSVP button stays hidden until a valid HTTP(S) destination is set. This invitation does not create a new RSVP database, connect to the old backend, or submit RSVP data itself.

BEFORE SHARING
Replace the placeholders in Timeline, Dress Code, Entourage, Gentle Reminders, and Our Story. The dress colors are a sample from the reference, not confirmed wedding instructions. The countdown is set to Friday, January 29, 2027 at 1:30 PM Philippine time (UTC+08:00). Check both directions buttons on your phone before sharing. The site uses Google Fonts for a close visual match; browser fallback fonts are used when they are unavailable. Photos and decorations from the screenshots are not included.
