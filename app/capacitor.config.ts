import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.koinevox.reader",
  appName: "KoineVox",
  webDir: "dist",
  ios: {
    contentInset: "automatic",
    backgroundColor: "#141311",
    allowsLinkPreview: false,
  },
  android: {
    backgroundColor: "#141311",
  },
  server: {
    androidScheme: "https",
  },
};

export default config;
