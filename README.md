# Sanitized Family Controls Share Folder

This folder is a sanitized, shareable extraction from a real Expo/React Native app that uses iOS Family Controls for app blocking.

The goal is to:

- show how app blocking can be built with `FamilyControls`, `ManagedSettings`, and `DeviceActivity`
- share the implementation without exposing production identifiers, team IDs, or tokens
- provide a realistic starting point that other people can adapt to their own projects

What is not included:

- no real bundle IDs
- no real app group
- no team ID
- no production domains
- no Sentry or API tokens
- no `.xcodeproj` or other signing-specific build artifacts

## Important context

I built this while working on Windows.

I only had access to a MacBook once for the first iOS build and the initial Xcode setup. After that, the practical workflow was:

- do most of the implementation work on Windows
- keep the native files in the repository
- go back to macOS/Xcode only when native iOS integration or builds needed to be checked again

For the MVP, I also worked directly inside the generated `ios/` folder instead of trying to force everything into a clean reusable abstraction immediately.

That means this setup came out of shipping an MVP first, not out of building a polished public package from day one.

## What is in this folder

`module/`

- a local Expo module for the JS API and the main native iOS logic
- a `ShieldActionExtension` example for handling shield button actions
- a `DeviceActivityMonitor` example for restoring blocks after a temporary unlock

`templates/`

- minimal entitlements templates for the main app and both extensions

## How this was built in the real app

The implementation works, but the setup is not especially elegant or fully automated. The part around extension targets is pragmatic and a bit rough.

The rough process was:

1. Create a local Expo module under `modules/expo-family-controls`.
2. Put the main native Family Controls logic into that module.
3. Run `expo prebuild --platform ios`.
4. Open the generated iOS project in Xcode on macOS.
5. Manually create the iOS extension targets.
6. Wire the shield and device activity files into the generated targets.
7. For the MVP, continue editing directly in the generated `ios/` folder where needed, because that was the fastest way to get the feature shipped.

In the real app, some files effectively existed in two places:

- inside the local module as the canonical source I wanted to keep
- inside the generated `ios/` project because the extension targets had to build there

That duplication is part of why I describe the setup as a bit hacky.

## Why this is hacky

- Expo modules are fine for the main app native code.
- iOS extensions like `ShieldActionExtension` and `DeviceActivityMonitor` are not a clean Expo-module-only workflow.
- `expo prebuild` does not give you a complete, ready-to-go setup for these extension targets.
- Once those targets exist, you still have to manage native Xcode wiring manually.
- For an MVP, it can be faster to patch the generated `ios/` folder directly than to build the perfect reusable structure first.

If you use this approach in a real product, expect some manual Xcode maintenance.

## Architecture overview

The main building blocks are:

1. `ExampleFamilyControlsModule.swift`
   Exposes the Expo JS API, requests Family Controls authorization, presents `FamilyActivityPicker`, stores the block configuration, and applies shields.

2. `ShieldActionExtension.swift`
   Handles shield button actions. Instead of putting too much logic into the extension, it mainly sets a shared flag in the app group and optionally triggers a local notification.

3. `FamilyControlsDeviceActivityMonitor.swift`
   Handles relocking after a temporary unlock expires.

4. App Group + shared `UserDefaults` + Darwin notifications
   This is the bridge between the main app and the extensions.

## Placeholders you must replace

Search for these placeholder values and replace them with your own:

- `group.com.example.familycontrols`
- `com.example.familycontrols.pendingUnlock`
- `com.example.familycontrols.temporaryUnlock`
- display names such as `Example App`

You also need to set your own `PRODUCT_BUNDLE_IDENTIFIER` values in your real iOS project.

## How to integrate this into your own Expo project

### 1. Add the local module

Place the folder somewhere like `modules/expo-family-controls` and reference it in `package.json`:

```json
{
  "dependencies": {
    "expo-family-controls": "file:./modules/expo-family-controls"
  }
}
```

Then install dependencies normally.

### 2. Set the iOS requirements

You need:

- a real iPhone for testing, not the simulator
- a paid Apple Developer account
- the Family Controls capability
- one shared app group for the main app and both extensions

A minimal `app.config.ts` example:

```ts
export default {
  expo: {
    ios: {
      deploymentTarget: '16.0',
      infoPlist: {
        NSFamilyControlsUsageDescription:
          'This app needs Screen Time access to block selected apps.',
      },
      entitlements: {
        'com.apple.developer.family-controls': true,
      },
    },
  },
}
```

In practice, I prefer configuring the shared app group directly in Xcode and in the entitlements files, instead of assuming Expo will cleanly handle all extension-related native setup for me.

### 3. Run prebuild

```bash
npx expo prebuild --platform ios
```

### 4. Open Xcode on macOS

In the generated `ios/` project, manually create these two targets:

1. `Shield Action Extension`
2. `Device Activity Monitor Extension`

Then move or copy the example files from this folder into the appropriate targets.

### 5. Wire the entitlements

Use the templates in `templates/` as a starting point.

The main app, shield extension, and device activity extension all need the same app group.

### 6. Use the JS API

Minimal example:

```ts
import * as FamilyControls from 'expo-family-controls'

const auth = await FamilyControls.requestAuthorization()

if (auth.authorized) {
  const blockedItems = await FamilyControls.presentFamilyActivityPicker()

  await FamilyControls.setBlockConfiguration({
    blockedItems,
    isActive: true,
  })
}
```

## Limitations

- only testable on real iPhones
- very iOS-specific
- Expo Go is not enough
- extension targets remain a manual Xcode step
- after `prebuild` or native refactors, you may need to re-check file membership and target wiring

## What I intentionally did not include

- `project.pbxproj`
- signing settings
- provisioning profiles
- production entitlements
- production URL schemes or domains
- Sentry configuration

So this is intentionally closer to a technical example package than a fully polished drop-in starter.