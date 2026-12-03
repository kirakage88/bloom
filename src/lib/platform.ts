/** True inside the Windows desktop app (the Tauri wrapper). Always false in the browser build. */
export const isDesktopApp = (): boolean => typeof window !== 'undefined' && '__TAURI__' in window
