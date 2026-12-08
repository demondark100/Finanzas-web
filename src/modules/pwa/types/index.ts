export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

export type PwaInstallStatus =
  | "checking"
  | "installed"
  | "promptable"
  | "ios-safari"
  | "manual-browser"
  | "unsupported";

export type PwaPromptOutcome = "accepted" | "dismissed" | "unavailable";

export interface PwaInstallContextValue {
  status: PwaInstallStatus;
  isDismissed: boolean;
  isInstalling: boolean;
  promptInstall: () => Promise<PwaPromptOutcome>;
  dismissCard: () => void;
}
