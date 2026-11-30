import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.desflyer.shopkepper",
  appName: "ShopKepper",
  webDir: "public",
  server: {
    url: "https://xerox-mate-shop.vercel.app/",
    cleartext: false,
  },
};

export default config;
