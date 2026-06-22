import { useMemo } from "react";
import BrowserDetector, {
  type BrowserInfo,
  type FeatureSupport,
  type WebViewDetails,
  type EnvironmentInfo,
} from "./Browserdetector";

export interface UseBrowserDetectorResult {
  browserInfo: BrowserInfo;
  featureSupport: FeatureSupport;
  webView: WebViewDetails;
  environment: EnvironmentInfo;
  deviceType: string;
  detector: BrowserDetector;
}

/**
 * CSR 專用:UA 在整個 session 內不會變,
 * 所以用 useMemo 建立一次 instance 即可,不需要 useEffect / useState。
 *
 * @param userAgent 可選,測試時可手動傳入 UA 字串
 */
export function useBrowserDetector(
  userAgent?: string,
): UseBrowserDetectorResult {
  const detector = useMemo(
    () => new BrowserDetector(userAgent ?? window.navigator.userAgent),
    [userAgent],
  );

  return useMemo(
    () => ({
      browserInfo: detector.getBrowserInfo(),
      featureSupport: detector.getFeatureSupport(),
      webView: detector.isWebView(),
      environment: detector.getEnvironmentInfo(),
      deviceType: detector.getDeviceType(),
      detector,
    }),
    [detector],
  );
}
