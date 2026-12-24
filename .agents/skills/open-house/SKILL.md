---
name: open-house
description: Turn the sample party room site into the owner's own booking site. Fits the name on the place card, wordmark, colors, copy, hourly prices, people, table layouts, table settings and items to add, photos, sound, fire and cleaning rules, contact details, tab titles and share image to the room, connects database and storage, copies the space, prices, booking questions, details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their party room details, asks to fit the site to their room or another hourly space, connect a database or storage ("DB 연동해줘"), receive real bookings, edit prices, seating or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the house

The tables, migrations and admin already exist; only the database and storage are
not connected. What guests see now is a sample from `src/lib/sample-house`, and
booking requests stay in their own browser. This skill makes that sample the owner's
house, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with house details, or "우리 파티룸에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:house` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-house/items.ts`. Note what is filled in, what is blank and what still
   says 애프터세븐, After Seven, 견본 or 적는 자리. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the place card, weekday and weekend hourly price, shortest and
   longest booking, people included and the most allowed by the building, how the tables can be set
   and how many people each way takes, what the price already includes, when speakers go down, which
   fire is allowed, who cleans what, exits and extinguishers, opening hours and closed days, time to
   leave before and after each booking, refund terms, map link, owner and business number, a logo
   and photos if they have any, bookings already taken elsewhere, and the admin email and password
   (step 9). Do not ask again for what was given. If the owner says to decide or leaves something
   open, keep the sample there and list it at the end. **Safety, capacity and fire rules are never
   yours to decide**: leave the place to fill in. Keep working on what is already known.
3. **Fit the site to the room.** Change every place in the table below. Then open the home,
   `/space`, `/table`, `/price`, `/guide` and `/reserve` at 1440px and 390px. Check that the name fits
   the place card, that adding people adds chairs up to each layout's limit, and one total by hand.
   `grep -rniE "애프터세븐|after.?seven" src public docs/brand` must find only the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the house.** Run `pnpm seed:house`. It uploads the photos and registers the
   space, prices, booking questions and house details. The sample bookings are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every booking already taken elsewhere, repairs and
   site visits in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Send one booking request, confirm it in
   관리자 → 예약, cancel it and delete it. Check that the total
   matches the owner's price list, that a closed day offers no times, that nothing past midnight
   can be picked, and that the next free start leaves the preparation and cleaning time. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the house

Use only what the owner gave. Never invent size, capacity, past gatherings or reviews; leave out
what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Name on the place card, Korean name, first-screen text, contact, address, business number | `house` in `src/lib/sample-house/items.ts`. The card fits about twelve letters; for a longer name lower `--card-size` in `src/app/globals.css` |
| Hero photos | `hero.image` 16:9 and `hero.mobileImage` 4:5. If the photo has a blank card elsewhere, change `--card-y`, `--card-w`, `--card-size` in `.hero-picture`. If it has no card, set `hero.card` to `false` and the name sits large on the wall |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Price, weekend price, people, shortest and longest booking, hours | `spaces` in `items.ts`. `extraPrice` is once per extra person. A second room is another entry |
| Table layouts | `layouts` of the space: `kind` (`long`, `split`, `stand`) decides the drawing, `maxPeople` the number of seats, `price` is once per booking. Keep only the ways the room can really be set |
| Time packages (낮, 저녁, 밤) | The site charges by the hour. For a fixed package set `minMinutes` and `maxMinutes` to its length and `booking.step` to match, or ask the owner to choose an hourly price |
| First recommended time | `booking.first`, minutes from midnight (`1140` is 19:00). Three hours from there are offered first, kept inside `minMinutes` and `maxMinutes`. Change the texts that say 일곱 시 with it |
| Preparation and cleaning, start interval, length unit, notice, months ahead | `booking` in `house`. Multiples of 10 minutes. `before + after` is the gap between two bookings |
| Opening hours, closed days | `hours`. 24:00 at the latest. `12-25` repeats every year, `2027-02-08` is that day only. Ask for 설날 and 추석: they move each year |
| Sound, fire, cleaning, safety | `rules`, `safety`, `specs`. Only what the owner confirmed |
| What the price includes | `table.included`, and `included` of the space |
| Table settings and items to add | `gear`. `group: 'table'` has a 4:5 photo, `group: 'thing'` a square one. `per: 'use'` once, `per: 'hour'` for every hour. An empty list hides it. No alcohol |
| Evenings, kitchen and window seat, last photo | `scenes`, `places`, `late`. Remove a place the room does not have |
| Refund terms, price note, what is included | `refunds`, `priceNote`, `included` |
| What guests are asked | `questions` in the same file |
| Another hourly space (meeting room, studio) | `grep -rn "식탁\|저녁\|파티룸" src/services src/app src/lib/sample-house`. Prices and gaps work as they are |
| Colors | The `:root` block under "사이트 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more |
| Fonts | The `@fontsource-variable` packages imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-numeral` |
| Photos | `public/house/`, with a 640px copy named `-s`. Keep each place's ratio: hero and last photo 16:9, phone hero (`hero-m`) and table settings 4:5, room, layouts and gatherings 3:2, items 1:1. `public/plan/` holds the cut-outs seen from above; keep them. Without photos, keep the sample ones that still fit and give the owner the list of what to replace |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:house` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "파티룸 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: spaces, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the house's hours and closed days, the space's hours, 시간 막기, the shortest booking plus the gap before and after, then the notice time. |
| "그 사이 요금이 바뀌었어요" | The guest opened the page before a price changed. Reloading shows the new total. |
| 19:00 is never recommended | The opening hours end before 22:00, or the shortest booking does not fit after `booking.first`. |
| A layout cannot be saved | Its people are above the space's 최대 인원. Raise that first. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, measurements and prices the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 예약 to confirm requests, 시간 막기 for
  repairs and bookings taken by phone, 공간과 요금 for prices, people and table layouts, 파티룸 정보 for
  the hero photos, table settings, rules, hours, closed days, items and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  guest with how to pay. There is no online payment.
- Bookings taken by phone or on another service are not synced. Block those times right away.
- Names and phone numbers are kept until the owner deletes them. The consent text promises
  one year, so delete old bookings with 개인정보까지 완전히 지우기.
- Bookings cannot cross midnight. Say so if the owner rents until late.
- The sound rule, fire rule, capacity and exit notes still marked 적는 자리 must be filled in before
  taking bookings. List them by name.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-house` to change a live site. Use the admin.
- Do not delete `src/lib/sample-house` or `public/house`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
