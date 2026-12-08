"use client";

import React from "react";
import { Download, Share, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Dictionary } from "@/i18n";
import { usePwaInstall } from "../pwa-context";
import styles from "./install-prompt-card.module.css";

interface InstallPromptCardProps {
  labels: Dictionary["pwa"];
}

export function InstallPromptCard({ labels }: InstallPromptCardProps) {
  const pwa = usePwaInstall();

  if (!pwa || pwa.isDismissed) return null;
  if (pwa.status !== "promptable" && pwa.status !== "ios-safari") return null;

  const isIos = pwa.status === "ios-safari";

  return (
    <Card className={styles["finanzas-install-card"]}>
      <div className={styles["finanzas-install-card__top"]}>
        <div className={styles["finanzas-install-card__lead"]}>
          <span className={styles["finanzas-install-card__icon"]} aria-hidden="true">
            {isIos ? <Share size={18} /> : <Download size={18} />}
          </span>
          <div className={styles["finanzas-install-card__text"]}>
            <h3 className={styles["finanzas-install-card__title"]}>{labels.bannerTitle}</h3>
            <p className={styles["finanzas-install-card__desc"]}>
              {isIos ? labels.iosHintDesc : labels.bannerDesc}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={pwa.dismissCard}
          className={styles["finanzas-install-card__close"]}
          aria-label={labels.dismissBtn}
        >
          <X size={16} />
        </button>
      </div>

      <div className={styles["finanzas-install-card__actions"]}>
        {isIos ? (
          <button
            type="button"
            onClick={pwa.dismissCard}
            className={`${styles["finanzas-install-card__btn"]} ${styles["finanzas-install-card__btn--primary"]}`}
          >
            {labels.iosGotItBtn}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={pwa.isInstalling}
              onClick={() => void pwa.promptInstall()}
              className={`${styles["finanzas-install-card__btn"]} ${styles["finanzas-install-card__btn--primary"]}`}
            >
              <Download size={15} /> {pwa.isInstalling ? labels.installingBtn : labels.installBtn}
            </button>
            <button
              type="button"
              onClick={pwa.dismissCard}
              className={styles["finanzas-install-card__btn"]}
            >
              {labels.laterBtn}
            </button>
          </>
        )}
      </div>
    </Card>
  );
}
