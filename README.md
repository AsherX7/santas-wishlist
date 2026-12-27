# 🎄 Santa's Wishlist

> Your Christmas Wishes, Delivered to the North Pole. 🎅

Santa's Wishlist is an interactive Christmas-themed web application that lets users create, customize, and manage their personal Christmas wishlists before sending them on a magical journey to the North Pole.

More than just a wishlist manager, it transforms the simple act of sharing Christmas wishes into an immersive festive experience.

## ✨ Features

### 🎁 Personal Christmas Wishlist
- Add gifts with names, prices, categories, and priorities.
- Upload gift images and add descriptions.
- Edit and delete wishlist items.
- Mark special gifts as **Most Wanted**.
- Organize gifts by category and priority.

### 🔍 Smart Wishlist Management
- Search gifts by name.
- Sort by price, priority, and alphabetical order.
- Filter by category and priority.
- View only your most-wanted gifts.

### 💰 Budget Tracker
- Track the total estimated wishlist value.
- Set a personal budget.
- Monitor budget usage through a progress indicator.
- View the most expensive gift and average gift price.

### 🎅 Nice or Naughty Meter
Answer fun Christmas-themed questions and discover your festive status!

Find out whether you're:
- Santa's Favourite!
- On the Nice List!
- Being Watched by Santa!
- A Little Naughty This Year!

### ✉️ Personalized Christmas Letter
- Generate a personalized letter to Santa.
- Preview your wishlist in a festive letter format.
- Include your name, gifts, prices, and priorities.
- Download your Christmas letter as a PDF.

### 🌀 Cinematic North Pole Delivery Experience

The signature feature of Santa's Wishlist!

When users send their wishlist, they experience a magical delivery sequence:

1. **Envelope Takeoff:** Their personalized Christmas envelope comes to life and flies towards a magical portal.
2. **Portal Journey:** The envelope travels through a swirling tunnel of magical lights and particles.
3. **North Pole Arrival:** The envelope emerges into a beautiful snowy landscape and lands in front of Santa's glowing Christmas house.
4. **Grand Confirmation:** The background blurs and a dramatic message fills the screen:

   **REACHED THE NORTH POLE!**

   Your wishlist has safely arrived at Santa's workshop. 🎄

### 📤 Sharing & Export
- Download wishlist letters as PDF.
- Share using supported device sharing options.
- Copy wishlist summaries.
- Share through WhatsApp.
- Prepare wishlist emails.

### 💾 Persistent Storage
Wishlist information is saved locally using browser LocalStorage, allowing users to revisit their wishes even after refreshing the page.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, layouts and animations |
| JavaScript | Application logic and interactions |
| LocalStorage | Persistent wishlist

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
