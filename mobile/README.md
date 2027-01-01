# Mobile App

React Native app of RoommateMatch (Expo, TypeScript). Implemented so far: registration (FR-01), sign-in and sign-out (FR-02) and the lifestyle questionnaire (FR-04).

The app works with the [Backend API](../backend/README.md) or with a mock server made from [docs/api/openapi.yaml](../docs/api/openapi.yaml). The mock keeps everything in memory. Use invented accounts only: consent (FR-13) is not implemented yet.

## Install and test

Needs Node.js 22.13 or newer (an even-numbered release).

```
cd mobile
npm install
npm run typecheck
npm test
npm run test:mock
```

## Start

Start the [Backend API](../backend/README.md) or the mock server (`npm run mock-api`), not both: they use the same port. Then start the app in another terminal:

```
npm start
```

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Browser (`npm run web`) | not needed, `http://localhost:3000` is the default |
| Android emulator | `http://10.0.2.2:3000` |
| Phone in the same network | `http://<address of the computer>:3000` |

Set the variable in `mobile/.env.local`, which Git ignores. After a change, run `npx expo start -c`.

On an iPhone, sign in to the same Expo account in Expo Go and on the computer (`npx expo login`).

Checked by hand on an iPhone with Expo Go and the Backend API on 2 January 2027: registration, sign-in, questionnaire and sign-out. Not checked on an Android phone.
