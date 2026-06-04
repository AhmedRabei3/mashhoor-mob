# Mashhoor Mobile App — ROADMAP

> **Ultimate Goal:** Build a production-ready cross-platform (iOS & Android) mobile app mirroring the Mashhoor web marketplace (https://barrow-beta.vercel.app/). Users can browse, search, filter, and interact with listings (Properties, Cars, Furniture, Medical Devices, Other), authenticate, chat with sellers, manage their wallet, create listings, and receive push notifications — all in Arabic-first, RTL, 60fps UX.

---

**Progress: 45%**

---

## Phase 1 — Foundation & Navigation Architecture

- [x] ROADMAP.md initialized
- [x] Root `_layout.tsx` — font loading (NotoKufiArabic), splash screen, `AppPreferencesProvider`, `GestureHandlerRootView`, `SafeAreaProvider`
- [x] App entry `index.tsx` — redirect logic (auth check → onboarding or tabs)
- [x] Tab Navigator — (home), (search), (messages), (profile) with custom tab bar
- [x] Route file skeleton: `(tabs)/_layout.tsx`, `(tabs)/(home)/index.tsx`, `(tabs)/search.tsx`, `(tabs)/messages.tsx`, `(tabs)/profile.tsx`
- [x] Auth group skeleton: `(auth)/_layout.tsx`, `(auth)/login.tsx`, `(auth)/register.tsx`

## Phase 2 — Authentication

- [x] Auth context (Context + useReducer + AsyncStorage) — session persist & bootstrap
- [x] Login screen — email/password, RTL form, validation
- [x] Register screen — name, email, password, RTL form
- [x] Forgot password screen
- [ ] Email verification screen
- [x] Auth guard middleware (redirect unauthenticated users)
- [x] Guest browsing — unauthenticated users land on Home Feed; Messages & Profile show login prompts; Login screen has "تصفح كزائر / Browse as Guest" button
- [x] Google sign-in on mobile (Expo AuthSession) + secure JWT exchange via `/auth/mobile/sign-in/google` for account parity with NextAuth web

## Phase 3 — Home Feed

- [x] API client setup (fetch-based, auto Bearer token from AsyncStorage)
- [x] Item types & DTOs mirrored from web (`ListingItem`, `ItemType`)
- [x] Home screen — category tab bar (All, Property, New Car, Used Car, Furniture, Medical, Other)
- [x] Debounced search bar
- [x] Listings `FlatList` with `ListingCard` (expo-image, title, price, location, type badge)
- [x] Infinite scroll (`loadMore` / `onEndReached`)
- [x] Empty state & skeleton loaders (animated shimmer)
- [x] DynamicIcon compatibility layer for server-side react-icons names (mapping + resilient fallback)

## Phase 4 — Search & Filters

- [ ] Search screen with debounced query input
- [ ] Filter bottom sheet — type, city, action (sell/rent), price range, distance
- [ ] Filter chips (active filter indicators)
- [ ] Results list (re-use ListingCard)

## Phase 5 — Listing Detail Screen

- [x] Map tab view with floating map CTA on home feed
- [ ] `items/[id].tsx` — full listing detail route
- [ ] Image gallery (horizontal scroll / lightbox)
- [ ] Listing info (title, price, type, status, description)
- [ ] Property-specific details (bedrooms, bathrooms, area, floor, etc.)
- [ ] Car-specific details (brand, model, year, fuel, transmission, mileage)
- [ ] Owner info card with "Chat" and "Purchase Request" buttons
- [ ] Map preview (location pin)
- [ ] Favorite toggle button
- [ ] Share button

## Phase 6 — Chat & Messaging

- [ ] Conversations list screen (`messages.tsx`)
- [ ] Chat conversation screen (`messages/[id].tsx`)
- [ ] Real-time messaging (WebSocket or polling)
- [ ] Unread badge on tab icon
- [ ] Chat block / report

## Phase 7 — User Profile

- [ ] Profile screen — avatar, name, stats (listings, reviews, balance)
- [ ] Edit profile (name, phone, image upload)
- [ ] My listings tab
- [ ] Favorites tab
- [ ] Identity verification section
- [ ] Logout

## Phase 8 — Create & Manage Listings

- [ ] Multi-step listing creation wizard
  - Step 1: Category & Type selection
  - Step 2: Basic info (title, price, action)
  - Step 3: Type-specific details
  - Step 4: Location picker
  - Step 5: Image upload (multi-image)
  - Step 6: Review & Submit
- [ ] Edit listing screen
- [ ] Delete listing with confirmation

## Phase 9 — Notifications

- [ ] Firebase Cloud Messaging (FCM) integration
- [ ] Push notification permission request
- [ ] In-app notifications list screen
- [ ] Notification badge on tab

## Phase 10 — Wallet & Subscriptions

- [ ] Wallet balance display on profile
- [ ] Transaction history screen
- [ ] Subscription status & renewal
- [ ] ShamCash activation flow
- [ ] Referrals screen (invite friends, earn balance)

## Phase 11 — Polish & Performance

- [ ] RTL full audit (all screens)
- [ ] Dark mode support
- [ ] Haptic feedback on key interactions
- [ ] Image caching optimization (expo-image)
- [ ] Error boundaries & global error screen
- [ ] Offline state handling

## Phase 12 — Testing & Release

- [ ] Unit tests for stores and utilities
- [ ] E2E smoke tests
- [x] App icons & splash screen assets
- [ ] EAS Build configuration
- [ ] Android / iOS release prep
