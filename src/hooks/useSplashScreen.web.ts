export async function preventAutoHideAsync(): Promise<void> {
  // No-op on web - splash screen is handled by HTML/CSS
  return;
}

export async function hideAsync(): Promise<void> {
  // No-op on web
  return;
}