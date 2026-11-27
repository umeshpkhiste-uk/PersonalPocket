import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Modal, ModalProps, Platform, StyleSheet, useWindowDimensions, View } from "react-native";

export const PHONE_FRAME_ID = "phone-frame";

// RN-web's Modal portals to <body>, escaping the desktop phone frame. When the frame is
// mounted, portal into it instead so sheets and pickers stay on the "phone".
export function FrameModal(props: ModalProps) {
  useWindowDimensions(); // re-render when the frame appears/disappears on resize
  const host = Platform.OS === "web" ? document.getElementById(PHONE_FRAME_ID) : null;

  useEffect(() => {
    if (!host || !props.visible) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && props.onRequestClose?.({} as any);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [host, props.visible, props.onRequestClose]);

  if (!host) return <Modal {...props} />;
  if (!props.visible) return null;
  return createPortal(<View style={[StyleSheet.absoluteFill, { zIndex: 1000 }]}>{props.children}</View>, host);
}
