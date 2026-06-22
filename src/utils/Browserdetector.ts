import Bowser from "bowser";
import isElectron from "is-electron";

// ---- 全域型別擴充(這些都是非標準屬性,需要自行宣告)----
declare global {
  interface Window {
    chrome?: {
      webview?: unknown;
    };
  }
  interface Navigator {
    msMaxTouchPoints?: number;
  }
}

// is-electron 本身只是一個 function,並沒有 main / renderer 屬性。
// 原始程式有用到 isElectron.main / isElectron.renderer,這裡保留型別空間,
// 實際執行時若套件未提供這兩個屬性會是 undefined。
type IsElectronFn = (() => boolean) & {
  main?: boolean;
  renderer?: boolean;
};
const isElectronFn = isElectron as IsElectronFn;

// ---- 型別定義 ----
export type WebViewType =
  | "browser"
  | "electron"
  | "android-webview"
  | "ios-webview"
  | "facebook"
  | "instagram"
  | "line";

export interface WebViewDetails {
  isWebView: boolean;
  type: WebViewType;
  isElectron: boolean;
  isWebView2: boolean;
}

export interface EnvironmentInfo {
  type: "browser" | "electron";
  isElectron: boolean;
  isMainProcess?: boolean;
  isRenderer?: boolean;
}

export interface BrowserInfo {
  browser: {
    name: string;
    version: string;
    engine: Bowser.Parser.EngineDetails;
    isWebView: boolean;
    webViewType: WebViewType;
    isWebView2: boolean;
    isElectron: boolean;
    electronDetails: {
      isMainProcess?: boolean;
      isRenderer?: boolean;
    } | null;
  };
  os: {
    name: string;
    version: string;
    versionName: string;
  };
  platform: {
    type: string;
    vendor: string;
  };
  userAgent: string;
}

export interface FeatureSupport {
  cookies: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  webWorkers: boolean;
  webGL: boolean;
  touchScreen: boolean;
}

class BrowserDetector {
  private detector: Bowser.Parser.Parser;
  private ua: string;

  constructor(userAgent: string = window.navigator.userAgent) {
    this.detector = Bowser.getParser(userAgent);
    this.ua = userAgent.toLowerCase();
  }

  isWebView(): WebViewDetails {
    const rules: Record<string, () => boolean> = {
      // Electron 環境檢測
      electron: () => isElectronFn(),
      // Android WebView
      "android-webview": () =>
        this.ua.includes("wv") || // Android WebView 的標準標記
        (this.ua.includes("android") && !this.ua.includes("chrome/")),
      // iOS WebView
      "ios-webview": () =>
        /(iphone|ipod|ipad).*applewebkit(?!.*safari)/i.test(this.ua),
      // Facebook App
      facebook: () => this.ua.includes("fban") || this.ua.includes("fbav"),
      // Instagram App
      instagram: () => this.ua.includes("instagram"),
      // LINE App
      line: () => this.ua.includes("line/"),
    };

    const webViewDetails: WebViewDetails = {
      isWebView: false,
      type: "browser",
      isElectron: isElectronFn(),
      isWebView2: window?.chrome?.webview !== undefined,
    };

    // 檢查各種 WebView
    for (const [key, checker] of Object.entries(rules)) {
      if (checker()) {
        webViewDetails.isWebView = true;
        webViewDetails.type = key as WebViewType;
        break;
      }
    }

    return webViewDetails;
  }

  getEnvironmentInfo(): EnvironmentInfo {
    const isElectronEnv = isElectronFn();

    let envDetails: EnvironmentInfo = {
      type: "browser",
      isElectron: isElectronEnv,
    };

    if (isElectronEnv) {
      envDetails = {
        ...envDetails,
        type: "electron",
        // 在 Electron 環境中可以獲取更多資訊
        isMainProcess: isElectronFn.main,
        isRenderer: isElectronFn.renderer,
      };
    }

    return envDetails;
  }

  getBrowserInfo(): BrowserInfo {
    const webViewInfo = this.isWebView();
    const envInfo = this.getEnvironmentInfo();

    return {
      browser: {
        name: this.detector.getBrowser().name || "Unknown",
        version: this.detector.getBrowser().version || "N/A",
        engine: this.detector.getEngine(),
        // 增加 WebView 資訊
        isWebView: webViewInfo.isWebView,
        webViewType: webViewInfo.type,
        isWebView2: webViewInfo.isWebView2,
        // Electron 資訊
        isElectron: envInfo.isElectron,
        electronDetails: envInfo.isElectron
          ? {
              isMainProcess: envInfo.isMainProcess,
              isRenderer: envInfo.isRenderer,
            }
          : null,
      },
      os: {
        name: this.detector.getOS().name || "Unknown",
        version: this.detector.getOS().version || "N/A",
        versionName: this.detector.getOS().versionName || "N/A",
      },
      platform: {
        type: this.detector.getPlatform().type || "Unknown",
        vendor: this.detector.getPlatform().vendor || "Unknown",
      },
      userAgent: this.ua,
    };
  }

  getFeatureSupport(): FeatureSupport {
    return {
      cookies: navigator.cookieEnabled,
      localStorage: !!window.localStorage,
      sessionStorage: !!window.sessionStorage,
      webWorkers: !!window.Worker,
      webGL: this.hasWebGL(),
      touchScreen: this.hasTouchScreen(),
    };
  }

  hasWebGL(): boolean {
    try {
      const canvas = document.createElement("canvas");
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
    } catch (e: any) {
      return false;
    }
  }

  hasTouchScreen(): boolean {
    return (
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      (navigator.msMaxTouchPoints ?? 0) > 0
    );
  }

  getDeviceType(): string {
    const platform = this.detector.getPlatform().type;
    if (platform === "mobile") return "行動裝置";
    if (platform === "tablet") return "平板";
    return "桌上型電腦";
  }
}

export default BrowserDetector;
