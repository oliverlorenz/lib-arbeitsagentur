import type { Profile } from './profile.types.js';

export class ProfileService {
  public static applyUpdate(current: Profile, patch: Partial<Profile>): Profile {
    return { ...current, ...patch };
  }
}
