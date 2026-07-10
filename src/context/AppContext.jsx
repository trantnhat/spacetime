import React, { createContext, useContext, useState } from "react";
import config from "../config/config";
const NODE_URL = config.NODE_URL;

// 전역 상태를 저장할 Context 생성
const AppContext = createContext();

// Context Provider 생성
export const AppProvider  = ({ children }) => {
  const [appState, setAppState] = useState({
    version: "0.0.1",
    appName: "SpaceTimeUtil",
    ntpServer: `${NODE_URL}`,
  });

  const setNtpServer = (newServer) => {
    setAppState((prev) => ({ ...prev, ntpServer: newServer }));
  };

  return (
    <AppContext.Provider value={{ ...appState, setNtpServer }}>
      {children}
    </AppContext.Provider>
  );
};

// Context 소비를 위한 Custom Hook
export const useApp = () => {
  return useContext(AppContext);
};