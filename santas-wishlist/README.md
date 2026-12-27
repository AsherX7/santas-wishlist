# Santa's Wishlist
*Your Christmas Wishes, Delivered to the North Pole.*

## Run
No installation or build. Unzip and open `index.html`, or serve the folder:

    python3 -m http.server 8000     # then open http://localhost:8000

Use the served (or any HTTPS) version to demo Copy and Share reliably.

## Dependencies (already bundled, works offline)
GSAP (animation) and jsPDF (PDF) in `vendor/`; Cinzel Decorative and Cormorant Garamond in `assets/fonts/`.
To refresh: `npm i gsap jspdf @fontsource/cinzel-decorative @fontsource/cormorant-garamond`

## Files
| File | Job |
|---|---|
| index.html | Screens and dialogs |
| style.css | Theme and responsive layout |
| app.js | Storage, gifts, search/sort/filter, budget, Nice meter, snow |
| letter.js | Letter drawing, PDF, sharing, envelope |
| delivery.js | Four-scene delivery animation |
| assets/images | 3D scenery and gift boxes, rendered in Blender for this project |

## Features
Landing page; gift add/edit/delete/details with image upload and Most Wanted; search, filters and sorting; budget tracker in ₹;
Nice/Naughty meter; editable letter with live preview and multi-page PDF; Web Share, clipboard, WhatsApp and email draft;
envelope with wax seal and stamp; flight, portal, tunnel, landing and "REACHED THE NORTH POLE!" scenes; LocalStorage persistence;
reduced-motion version; reset with confirmation.

## Limitations
- There is no Santa character. The scenery is a 3D render of his house, not a photograph.
- PDF pages are high-resolution images, so their text cannot be selected or searched.
- Data stays in one browser. Uploaded images are shrunk, but LocalStorage is still only a few MB.
- Web Share depends on the browser; where it is missing the list is copied instead.
- The email draft has no recipient, and nothing is actually sent to Santa. Very long lists may be cut off by email apps.
- No sound effects.
