import React, { createContext, useContext, useState, useEffect } from "react";
import apiCall from "../utils/APICall";
// import { useNavigate } from "react-router-dom";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("isLoggedIn") === "true" ? true : false;
  });
  const [authority, setAuthority] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deviceIdLoading, setDeviceIdLoading] = useState(true);
  const [deviceId, setDeviceId] = useState(null);
  const [company, setCompany] = useState("");

  // 초기 로그인 또는 권한 확인
  const fetchUserType = async () => {
    try {
      const response = await apiCall({
        address: "auth/check-session",
        method: "GET",
        credentials: "include",
      });
      // alert(response);

      if(response.isLoggedIn){
        setIsLoggedIn(response.isLoggedIn);
        setAuthority(response.auth_level); // ✅ 권한 저장
        if(response.company){
          setCompany(response.company);
        }
        console.log('세션 체크 확인 성공', response.isLoggedIn, response.auth_level);
      }else {
        console.log('세션 체크 실패', response);
        handleSessionExpired();
      }
    } catch (error) {
      console.error("Error checking session:", error);
    }finally{
      setLoading(false);
    }
  };

  const handleSessionExpired = () =>{
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
    setAuthority(null);
    // window.location.reload();
  }

  // 1. 로그인 상태 확인 및 초기 권한 확인
  useEffect(() => {
    console.log('deviceId check');
    if(window.electron && window.electron.getDeviceId){
      window.electron.getDeviceId().then((storedDeviceId) =>{
        if(storedDeviceId){
          setDeviceId(storedDeviceId);
        }
        setDeviceIdLoading(false);
      })
    }
    console.log('초기 상태 확인, userContext');
    fetchUserType();

    // if(isLoggedIn){
    //   fetchUserType();
    // }else{
    //   setLoading(false);
    // }
  }, []);

  // 2. 주기적 권한 확인
  useEffect(() => {
    console.log('userContext, interval check');
    if (isLoggedIn) {
      const interval = setInterval(fetchUserType, 5 * 60 * 1000); // 5분마다 권한 확인
      return () => clearInterval(interval); // 컴포넌트 언마운트 시 정리
    }
  }, [isLoggedIn]);

  if (loading) {
    return <div>Loading... 🔄</div>; // ✅ 로딩 표시
  }

  return (
    <UserContext.Provider value={{ isLoggedIn, setIsLoggedIn, authority, setAuthority, company, deviceId, 
      setDeviceId, deviceIdLoading}}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);