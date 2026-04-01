export interface AppSelection {
  token: string
  bundleIdentifier?: string
  displayName?: string
  iconBase64?: string
}

export interface AppBlockedItem {
  type: 'app'
  token: string
  bundleIdentifier?: string
  displayName?: string
  iconBase64?: string
}

export interface CategoryBlockedItem {
  type: 'category'
  token: string
  categoryName: string
}

export type BlockedItem = AppBlockedItem | CategoryBlockedItem

export interface ScheduleConfig {
  intervalStart: number
  intervalEnd: number
  repeats: boolean
  warningTime: number
}

export interface BlockConfiguration {
  blockedItems: BlockedItem[]
  schedule?: ScheduleConfig
  isActive: boolean
}

export interface AuthorizationStatus {
  authorized: boolean
  status: 'notDetermined' | 'denied' | 'approved'
}

export interface TemporaryUnlockResult {
  unlocked: boolean
  expiresAt: number
}

export interface RelockResult {
  locked: boolean
}

export interface ExpoFamilyControlsModule {
  requestAuthorization(): Promise<AuthorizationStatus>
  getAuthorizationStatus(): Promise<AuthorizationStatus>
  presentFamilyActivityPicker(): Promise<BlockedItem[]>
  setBlockConfiguration(config: BlockConfiguration): Promise<void>
  getBlockConfiguration(): Promise<BlockConfiguration | null>
  clearAllBlocks(): Promise<void>
  isAppBlocked(bundleIdentifier: string): Promise<boolean>
  temporaryUnlock(durationMinutes: number): Promise<TemporaryUnlockResult>
  isTemporarilyUnlocked(): Promise<boolean>
  getRemainingUnlockTime(): Promise<number>
  relockApps(): Promise<RelockResult>
  checkAndClearPendingUnlock(): boolean
}