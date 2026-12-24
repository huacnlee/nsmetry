/**
 * App updates through NSH's updater: the source is nsh.json's "updater" (the latest GitHub Release's
 * latest.json), and NSH's built-in prompt asks the user. The desktops download, replace the app and
 * restart; Android opens the APK's link and iOS the release page. The web and development runs find nothing.
 */
import { promptForUpdate, shellInfo } from "nsh/updater";

const RECHECK_MS = 6 * 60 * 60 * 1000;

let started = false;

/** The installed app's version, or null where the app does not update itself (web, `nsh run`, tests). */
export function appVersion(): string | null {
  return shellInfo().version ?? null;
}

/** Checks quietly now and every few hours: the prompt shows only when there is a version to offer. */
export function startUpdateChecks(): void {
  if (started || !appVersion()) return;
  started = true;
  void promptForUpdate({ quiet: true });
  setInterval(() => void promptForUpdate({ quiet: true }), RECHECK_MS);
}

/** "Check for Updates…": the user also hears that the app is up to date or that the check failed. */
export function checkForUpdates(): void {
  void promptForUpdate();
}
