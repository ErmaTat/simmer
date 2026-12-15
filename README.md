# Simmer — website

Homepage hero for **Simmer by Sweet November Bistro**, a fine-dining restaurant off Gold & Base, Jos, Plateau.

The page has five dark hero concepts and a **switcher** to flip between them, so the client can compare the options on a real phone and a real desktop before one is chosen.

| # | Concept | Idea |
|---|---------|------|
| 01 | Candlelight | Full-screen dining room, centred serif headline, booking bar |
| 02 | The Plate | Dish photography beside the headline, booking strip (phone: sticky Call / Book bar) |
| 03 | Triptych | Large Simmer logo crossing into the reception photo, rotating signature dishes |
| 04 | Marquee | Moody bar photo with the logo across the bottom |
| 05 | The Reel | The Instagram reel in three portrait panels (phone: one full-screen video) with a sound toggle |

## Run it locally

Plain HTML, CSS and JavaScript, with no build step and no dependencies.

```
node scripts/serve.mjs
```

Then open http://localhost:4173. Opening `index.html` directly also works, but the video seeks more reliably through the server.

## Switching concepts

- The **switcher** sits on the right edge: arrows step through the concepts, and the number opens a list. On phones it collapses to a slim tab.
- Keyboard: <kbd>[</kbd> and <kbd>]</kbd>.
- Link to one concept: `?hero=candlelight`, `plate`, `triptych`, `marquee` or `reel`.
- The last concept viewed is remembered on that device.
- Hide the switcher: `?switcher=off`. Once a concept is chosen, delete the other `<section data-hero>` blocks and the switcher markup.

## Structure

```
index.html          all five heroes, mobile menu, switcher
css/styles.css      shared styles, one block per hero, phone layouts at ≤ 820px
js/main.js          switcher, mobile menu, dish rotator, video and sound
scripts/serve.mjs   tiny local server (byte ranges for the video)
assets/brand        Simmer logo (small, header), wordmark (large), original logo file
assets/img          photography
assets/video        simmer-reel.mp4
```

## Still to supply / confirm

- **Phone number, opening hours and days**: shown as `[placeholders]`.
- **Signature dishes**: names and descriptions are `[placeholders]` in `index.html` (`data-name`, `data-desc` on each dish image).
- **Booking**: the forms aren't connected to anything yet. Wire them to the restaurant's booking system or a form service.
- **Higher-resolution assets**: the logo was traced up from a 225 px image and the reel is 360×640. A vector logo (SVG/PDF) and a full-quality reel will sharpen the large logo and the video. The reception and dining-room photos are also small.
- **Photography credits**: `dish-braised.jpg`, `dish-starter.jpg`, `dish-grill.jpg` and `bar.jpg` are stand-ins from [Unsplash](https://unsplash.com) (free under the Unsplash License). Replace them with Simmer's own shoot before launch. `dining-room.jpg`, `reception.jpg`, the logo and the reel were supplied by the client.
