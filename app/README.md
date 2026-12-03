# Par2Play members

Sprint 1 of the members app: sign-in, onboarding, one recommendation, and a mocked booking. The public website stays at the repo root and is not part of this package.

Open it on a phone with Expo Go, or in the phone browser after the site deploy.

## Expo Go

1. Install [Expo Go](https://expo.dev/go) on the phone.
2. From this folder, install and start the dev server:

```bash
cd app
npm install
npx expo start
```

3. Scan the QR code Expo prints. The phone and computer need to be on the same network. If they are not, stop the server and run `npx expo start --tunnel`, then scan the new QR code.

The dev server has to stay running. This environment does not have an Expo account, so there is no published Expo Go link yet.

## EAS Update

A link that keeps working after the dev server stops needs an Expo account and a token. This repo does not have either.

1. Create a free Expo account at https://expo.dev/signup.
2. From `app/`, run `npx eas-cli@latest login` and then `npx eas-cli@latest init`. That writes `extra.eas.projectId` into the app config.
3. Create an access token at https://expo.dev/accounts/[account]/settings/access-tokens with permission to update this project.
4. Add it to the GitHub repo as the Actions secret `EXPO_TOKEN`.
5. Publish the JavaScript bundle:

```bash
cd app
npx eas-cli@latest update --channel preview --message "Sprint 1"
```

`eas.json` already has a `preview` channel. Expo Go loads a project from a running dev server. A durable install is a preview build, created once with `npx eas-cli@latest build --profile preview --platform android` (an APK you can sideload) or the iOS equivalent. Later `eas update` publishes to that build.

## Phone browser

After this branch is merged, the same screens are at:

https://lumenhaus-hq.github.io/par2play-demo/app/

![QR code for the phone browser preview](docs/preview-qr.png)

That page is a web export of this React Native app. It is a quick preview. Expo Go is the phone install.

GitHub Pages publishes from `main` only. A pull request cannot get its own Pages URL without a second host. The workflow uploads a `members-app-web` artifact on each run so the built preview can be downloaded.

Deep links such as `/app/sign-in/` are copied as static `index.html` files so they load on GitHub Pages.

## Tests

```bash
cd app
npm run test:unit
npm run typecheck
EXPO_BASE_URL=/par2play-demo/app npm run export:web
node scripts/install-into-site.mjs
npm run test:e2e
```

`test:e2e` drives the onboarding flow at 390px and 360px, checks WCAG AA contrast, and fails on console or hydration errors and horizontal overflow.

Prices and products live only in `src/catalog.ts`. Recommendation order lives in `src/recommend.ts`. Points earn/redeem live in `src/points.ts` (members app only).

Booking opens Membership, Lessons, Swing eval, and Juniors as subpages with copy ported from the website offers. Confirm is where the slot and points wallet meet.

Screens sit on a grainy Signal gradient with ink/muted text held at WCAG AAA. Syne is the display face. Outfit is the sans.

## Photos

Unsplash photos, used as atmosphere. They are not members, coaches, or the Somerset studio.

- [Swing](https://unsplash.com/photos/1535131749006-b7f58c99034b) — welcome and swing evaluation
- [Green](https://unsplash.com/photos/1587174486073-ae5e5cff23aa) — bay and events
- [Iron](https://unsplash.com/photos/1593111774240-d529f12cf4bb) — lessons

Outfit's license is in `assets/fonts/OFL-Outfit.txt`. Fraunces is from Google Fonts under the SIL Open Font License.
