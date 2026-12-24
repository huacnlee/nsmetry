/**
 * macOS's app menu, with "Check for Updates…" where Mac apps keep it (so it is there before signing in too).
 * NSH adds the Edit and Window menus. Windows and Linux hide the title bar a menu bar would sit under, so
 * there, and on Android and iOS, the account menu has the item.
 */
import { platform } from "nsh";
import { isAvailable as hasWindow, Menu } from "nsh/desktop";
import { appVersion, checkForUpdates } from "../updates";

export function installAppMenu(): void {
  if (!hasWindow || platform.os !== "macos") return;
  Menu.setApplicationMenu([
    {
      label: "NsMetry",
      submenu: [
        { role: "about" },
        appVersion() !== null && { label: "Check for Updates…", onSelect: checkForUpdates },
        { type: "separator" },
        { role: "hide" },
        { role: "hideOthers" },
        { role: "showAll" },
        { type: "separator" },
        { role: "quit" },
      ],
    },
  ]);
}
