"use client";

import React from "react";
import { CheckCircle2, Download, Share, Smartphone } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Dictionary } from "@/i18n";
import { usePwaInstall } from "../pwa-context";
import styles from "./install-settings-card.module.css";

interface InstallSettingsCardProps {
  labels: Dictionary["pwa"];
  onToast: (message: string) => void;
}

export function InstallSettingsCard({ labels, onToast }: InstallSettingsCardProps) {
  const pwa = usePwaInstall();
  if (!pwa || pwa.status === "checking") return null;

  const isInstalled = pwa.status === "installed";
  const isPromptable = pwa.status === "promptable";
  const isIos = pwa.status === "ios-safari";

  const title = isInstalled
    ? labels.settingsInstalledTitle
    : isPromptable
      ? labels.settingsReadyTitle
      : isIos
        ? labels.settingsIosTitle
        : pwa.status === "unsupported"
          ? labels.settingsUnsupportedTitle
          : labels.settingsManualTitle;

  const desc = isInstalled
    ? labels.settingsInstalledDesc
    : isPromptable
      ? labels.settingsReadyDesc
      : isIos
        ? labels.iosHintDesc
        : pwa.status === "unsupported"
          ? labels.settingsUnsupportedDesc
          : labels.settingsManualDesc;

  const Icon = isInstalled ? CheckCircle2 : isIos ? Share : isPromptable ? Download : Smartphone;

  const handleInstall = async () => {
    const outcome = await pwa.promptInstall();
    if (outcome === "accepted") onToast(labels.installedToast);
  };

  return (
    <Card>
      <h3 className={styles["finanzas-install-settings__heading"]}>{labels.settingsTitle}</h3>
      <div className={styles["finanzas-install-settings__row"]}>
        <span
          className={`${styles["finanzas-install-settings__icon"]} ${
            isInstalled || isPromptable ? styles["finanzas-install-settings__icon--active"] : ""
          }`.trim()}
          aria-hidden="true"
        >
          <Icon size={16} />
        </span>
        <div className={styles["finanzas-install-settings__info"]}>
          <p className={styles["finanzas-install-settings__title"]}>{title}</p>
          <p className={styles["finanzas-install-settings__desc"]}>{desc}</p>
        </div>
      </div>

      {isPromptable && (
        <div className={styles["finanzas-install-settings__actions"]}>
          <button
            type="button"
            disabled={pwa.isInstalling}
            onClick={() => void handleInstall()}
            className={styles["finanzas-install-settings__btn"]}
          >
            <Download size={14} /> {pwa.isInstalling ? labels.installingBtn : labels.installBtn}
          </button>
        </div>
      )}
    </Card>
  );
}
