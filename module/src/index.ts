import { EventEmitter, requireOptionalNativeModule } from 'expo-modules-core'
import { Platform } from 'react-native'
import type {
  AuthorizationStatus,
  BlockConfiguration,
  BlockedItem,
  ExpoFamilyControlsModule,
  RelockResult,
  TemporaryUnlockResult,
} from './ExpoFamilyControls.types'

export type {
  AppSelection,
  AuthorizationStatus,
  BlockConfiguration,
  BlockedItem,
  ExpoFamilyControlsModule,
  RelockResult,
  ScheduleConfig,
  TemporaryUnlockResult,
} from './ExpoFamilyControls.types'

const NativeModule: ExpoFamilyControlsModule | null =
  Platform.OS === 'ios' ? requireOptionalNativeModule('ExpoFamilyControls') : null

export function isAvailable(): boolean {
  return !!NativeModule
}

export async function requestAuthorization(): Promise<AuthorizationStatus> {
  if (!NativeModule) {
    return {
      authorized: false,
      status: 'denied',
    }
  }
  return NativeModule.requestAuthorization()
}

export async function getAuthorizationStatus(): Promise<AuthorizationStatus> {
  if (!NativeModule) {
    return {
      authorized: false,
      status: 'denied',
    }
  }
  return NativeModule.getAuthorizationStatus()
}

export async function presentFamilyActivityPicker(): Promise<BlockedItem[]> {
  if (!NativeModule) {
    throw new Error('Family Controls is only available on iOS')
  }
  return NativeModule.presentFamilyActivityPicker()
}

export async function setBlockConfiguration(config: BlockConfiguration): Promise<void> {
  if (!NativeModule) {
    throw new Error('Family Controls is only available on iOS')
  }
  return NativeModule.setBlockConfiguration(config)
}

export async function getBlockConfiguration(): Promise<BlockConfiguration | null> {
  if (!NativeModule) {
    return null
  }
  return NativeModule.getBlockConfiguration()
}

export async function clearAllBlocks(): Promise<void> {
  if (!NativeModule) {
    return
  }
  return NativeModule.clearAllBlocks()
}

export async function isAppBlocked(bundleIdentifier: string): Promise<boolean> {
  if (!NativeModule) {
    return false
  }
  return NativeModule.isAppBlocked(bundleIdentifier)
}

export async function temporaryUnlock(
  durationMinutes: number = 15,
): Promise<TemporaryUnlockResult> {
  if (!NativeModule) {
    throw new Error('ExpoFamilyControls module is not available on this platform')
  }
  return NativeModule.temporaryUnlock(durationMinutes)
}

export async function isTemporarilyUnlocked(): Promise<boolean> {
  if (!NativeModule) {
    return false
  }
  return NativeModule.isTemporarilyUnlocked()
}

export async function getRemainingUnlockTime(): Promise<number> {
  if (!NativeModule) {
    return 0
  }
  return NativeModule.getRemainingUnlockTime()
}

export async function relockApps(): Promise<RelockResult> {
  if (!NativeModule) {
    throw new Error('ExpoFamilyControls module is not available on this platform')
  }
  return NativeModule.relockApps()
}

export function checkAndClearPendingUnlock(): boolean {
  if (!NativeModule) return false
  if (typeof NativeModule.checkAndClearPendingUnlock !== 'function') return false
  return NativeModule.checkAndClearPendingUnlock()
}

export function addPendingUnlockListener(handler: () => void): { remove: () => void } | null {
  if (!NativeModule) return null
  const emitter = new EventEmitter<{ onPendingUnlockRequest: () => void }>(NativeModule as never)
  return emitter.addListener('onPendingUnlockRequest', handler)
}

export default {
  isAvailable,
  requestAuthorization,
  getAuthorizationStatus,
  presentFamilyActivityPicker,
  setBlockConfiguration,
  getBlockConfiguration,
  clearAllBlocks,
  isAppBlocked,
  temporaryUnlock,
  isTemporarilyUnlocked,
  getRemainingUnlockTime,
  relockApps,
  checkAndClearPendingUnlock,
  addPendingUnlockListener,
}