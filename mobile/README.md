# Mobile App

React Native app of RoommateMatch (Expo, TypeScript). Implemented so far: registration (FR-01), sign-in and sign-out (FR-02) and the lifestyle questionnaire (FR-04).

The Backend API does not exist yet, so the app runs against a mock server made from [docs/api/openapi.yaml](../docs/api/openapi.yaml). The mock keeps everything in memory. Use invented accounts only: consent (FR-13) is not implemented yet.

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

Run the mock server and the app in two terminals:

```
npm run mock-api
npm start
```

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Browser (`npm run web`) | not needed, `http://localhost:3000` is the default |
| Android emulator | `http://10.0.2.2:3000` |
| Phone in the same network | `http://<address of the computer>:3000` |

Set the variable in `mobile/.env.local`, which Git ignores.
