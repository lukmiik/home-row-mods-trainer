import { onBeforeUnmount, onMounted, ref } from "vue";

interface NavigatorKeyboard {
  lock?: (keyCodes?: string[]) => Promise<void>;
  unlock?: () => void;
}

function getNavigatorKeyboard(): NavigatorKeyboard | undefined {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as Navigator & { keyboard?: NavigatorKeyboard }).keyboard;
}

/**
 * Manages Chrome Fullscreen + Keyboard Lock API so browser-reserved shortcuts
 * (Ctrl+W, Ctrl+T, Ctrl+N, Ctrl+Tab, F11) can be practiced safely.
 */
export function useCaptureMode() {
  const isCapturing = ref(false);
  const isKeyboardLocked = ref(false);

  const isSupported = typeof document !== "undefined" && Boolean(document.fullscreenEnabled);

  async function enterCaptureMode(): Promise<void> {
    if (!isSupported) return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      const keyboard = getNavigatorKeyboard();
      if (keyboard?.lock) {
        await keyboard.lock();
        isKeyboardLocked.value = true;
      }
      isCapturing.value = Boolean(document.fullscreenElement);
    } catch {
      isCapturing.value = Boolean(document.fullscreenElement);
      isKeyboardLocked.value = false;
    }
  }

  async function exitCaptureMode(): Promise<void> {
    try {
      getNavigatorKeyboard()?.unlock?.();
      isKeyboardLocked.value = false;
      if (typeof document !== "undefined" && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen was already exited by the browser
    } finally {
      isCapturing.value = false;
    }
  }

  async function toggleCaptureMode(): Promise<void> {
    if (isCapturing.value) {
      await exitCaptureMode();
    } else {
      await enterCaptureMode();
    }
  }

  function handleFullscreenChange(): void {
    const active = Boolean(document.fullscreenElement);
    isCapturing.value = active;
    if (!active) {
      getNavigatorKeyboard()?.unlock?.();
      isKeyboardLocked.value = false;
    }
  }

  onMounted(() => {
    document.addEventListener("fullscreenchange", handleFullscreenChange);
  });

  onBeforeUnmount(() => {
    document.removeEventListener("fullscreenchange", handleFullscreenChange);
    getNavigatorKeyboard()?.unlock?.();
  });

  return {
    isSupported,
    isCapturing,
    isKeyboardLocked,
    enterCaptureMode,
    exitCaptureMode,
    toggleCaptureMode,
  };
}
