# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Mobile Auth + NextAuth (JWT)

This app is configured to authenticate mobile users against the same identity system used by the web app.

### Current mobile auth endpoints

- `POST /api/auth/mobile/sign-in/email`
- `POST /api/auth/mobile/sign-up/email`
- `POST /api/auth/mobile/sign-in/google` (expects Google `idToken`)
- `GET /api/auth/mobile/session`
- `POST /api/auth/mobile/sign-out`

The mobile app stores only the mobile session object and sends:

- `Authorization: Bearer <access_token>`
- `X-Client: mashhoor-mobile`
- `X-Client-Version: 1`

### Why this is the right bridge

- Web keeps using NextAuth with JWT strategy and Google provider.
- Mobile performs Google sign-in via Expo AuthSession, then exchanges Google `idToken` at `/auth/mobile/sign-in/google`.
- Backend verifies token, finds/creates the same user record used by web login, then returns mobile bearer token.

This guarantees account parity: users can sign up on web and log into mobile (and vice versa) with the same account identity.

### Environment variables (mobile)

Create `.env` from `.env.example` and set:

- `EXPO_PUBLIC_API_URL`
- `EXPO_PUBLIC_AUTH_BRIDGE_URL`
- `EXPO_PUBLIC_AUTH_REQUIRE_BRIDGE`
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
- `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
- `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` (optional if you use OAuth fallback)
- `EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID` (fallback for Expo/dev and Android if missing dedicated Android client)

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
