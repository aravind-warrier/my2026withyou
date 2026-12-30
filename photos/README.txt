PHOTOS FOR OUR 2026
===================

You do NOT need a photo for every month.

1. Put photos in the month folders:      photos\january  ...  photos\december
   - Any file names (IMG_1234.jpg is fine).
   - Any number of photos per month. She can swipe or tap "Next photo".
   - Tap a photo to see it full screen, nothing cropped.

2. Put your spare photos in:             photos\more
   - Months that have NO photos of their own share these between them,
     in order, with no photo used twice among the months.
   - ALL spare photos are also shown together in a "More of us" gallery
     just before the letter, so none of them are wasted.
   - If there are no spares either, an empty month shows a little
     "too precious for a camera" heart message instead.

3. Double-click  UPDATE-PHOTOS.bat  (in the folder above this one).
   - It rebuilds photos.js so the website knows what is in your folders.
   - Run it again every time you add, remove or rename a photo.
   - It tells you how many photos each month has, and warns you about
     any HEIC (iPhone) or very large photos.

TIPS
- Allowed types: .jpg .jpeg .png .webp .gif .avif
- iPhone HEIC photos do not open in browsers. Convert them to JPG first
  (or Settings > Camera > Formats > Most Compatible).
- Keep each photo under about 1 MB (shorter side around 1600 px is plenty)
  so it opens fast on her phone.
- Nothing is ever cropped: the frame takes the shape of each photo
  (portrait, landscape or square). Tapping a photo shows it full screen.
- Photos in a month are shown in file-name order. Name them 01-..., 02-...
  if you want a specific order.

PUTTING IT ON GIT
- Commit and push the photos folder AND photos.js (and everything else).
- Reminder: on GitHub Pages the site and its photos are public to anyone
  who has the link, unless your repo and plan allow private Pages.
