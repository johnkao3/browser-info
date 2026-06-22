import { Card, Chip, Typography } from "@heroui/react";
import "./App.css";
import { useBrowserDetector } from "./utils/useBrowserDetector";

function App() {
  const { browserInfo, deviceType, featureSupport } = useBrowserDetector();

  return (
    <div className=" container mx-auto px-2 ">
      <Typography type="h1" className="mb-2">
        瀏覽器資訊檢測
      </Typography>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 瀏覽器資訊 */}
        <div>
          <Card>
            <Card.Header>
              <Card.Title>瀏覽器資訊</Card.Title>
              <Card.Description></Card.Description>
            </Card.Header>
            <Card.Content>
              <p>名稱：{browserInfo.browser?.name}</p>
              <p>版本：{browserInfo.browser?.version}</p>
              <p>引擎：{browserInfo.browser?.engine?.name}</p>

              {/* WebView 資訊 */}
              <div className="mt-4 pt-2 border-t border-divider">
                <div className="flex flex-col gap-2">
                  {/* 一般 WebView */}
                  <div className="flex justify-between items-center">
                    <span>WebView：</span>
                    <Chip
                      color={
                        browserInfo.browser?.isWebView ? "success" : "default"
                      }
                      variant="primary"
                      size="sm"
                    >
                      {browserInfo.browser?.isWebView ? "是" : "否"}
                    </Chip>
                  </div>

                  {/* WebView2 */}
                  <div className="flex justify-between items-center">
                    <span>WebView2：</span>
                    <Chip
                      color={
                        browserInfo.browser?.isWebView2 ? "success" : "default"
                      }
                      variant="primary"
                      size="sm"
                    >
                      {browserInfo.browser?.isWebView2 ? "是" : "否"}
                    </Chip>
                  </div>

                  {browserInfo.browser?.isWebView && (
                    <p className="mb-0">
                      類型：{browserInfo.browser?.webViewType}
                    </p>
                  )}
                </div>
              </div>

              {/* Electron 資訊 */}
              <div className="mt-4 pt-2 border-t border-divider">
                <div className="mb-1 flex justify-between items-center">
                  <span>Electron：</span>
                  <Chip
                    color={
                      browserInfo.browser?.isElectron ? "success" : "default"
                    }
                    variant="primary"
                    size="sm"
                  >
                    {browserInfo.browser?.isElectron ? "是" : "否"}
                  </Chip>
                </div>

                {browserInfo.browser?.isElectron && (
                  <div className="mb-1 flex items-center gap-1">
                    Process Type：
                    {browserInfo.browser?.electronDetails?.isMainProcess && (
                      <Chip color="default" variant="primary" size="sm">
                        Main Process
                      </Chip>
                    )}
                    {browserInfo.browser?.electronDetails?.isRenderer && (
                      <Chip color="default" variant="primary" size="sm">
                        Renderer Process
                      </Chip>
                    )}
                  </div>
                )}
              </div>
            </Card.Content>
          </Card>
        </div>

        {/* 作業系統資訊 */}
        <div>
          <Card>
            <Card.Header>
              <Card.Title>作業系統資訊</Card.Title>
              <Card.Description></Card.Description>
            </Card.Header>
            <Card.Content>
              <p>系統：{browserInfo.os?.name}</p>
              <p>版本：{browserInfo.os?.version}</p>
              <p className="mb-0">版本名稱：{browserInfo.os?.versionName}</p>
            </Card.Content>
          </Card>
        </div>

        {/* 平台資訊 */}
        <div>
          <Card>
            <Card.Header>
              <Card.Title>平台資訊</Card.Title>
              <Card.Description></Card.Description>
            </Card.Header>
            <Card.Content>
              <p>類型：{browserInfo.platform?.type}</p>
              <p>廠商：{browserInfo.platform?.vendor}</p>
              <p className="mb-0">裝置類型：{deviceType}</p>
            </Card.Content>
          </Card>
        </div>

        {/* 功能支援 */}
        <div>
          <Card>
            <Card.Header>
              <Card.Title>功能支援</Card.Title>
              <Card.Description></Card.Description>
            </Card.Header>
            <Card.Content>
              {Object.entries(featureSupport).map(([feature, supported]) => (
                <div key={feature} className="flex justify-between">
                  <span>{feature}</span>
                  <span className={supported ? "text-success" : "text-danger"}>
                    {supported ? "支援" : "不支援"}
                  </span>
                </div>
              ))}
            </Card.Content>
          </Card>
        </div>
      </div>

      {/* User Agent */}
      <Card className="mt-6 mb-4">
        <Card.Header>
          <Card.Title>User Agent</Card.Title>
          <Card.Description></Card.Description>
        </Card.Header>
        <Card.Content>
          <p className="text-sm break-all mb-0">{browserInfo.userAgent}</p>
        </Card.Content>
      </Card>
    </div>
  );
}

export default App;
