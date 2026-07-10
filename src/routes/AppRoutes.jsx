import React from "react";
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import mainMenus from "../config/menuConfig";
import pageConfig from "../config/pageConfig";
import Login from "../pages/Login";
import InstallSettings from "../pages/InstallSettings";
import Header from "../components/Header";
// import Sidebar from "../components/Sidebar";
import {useUser, UserProvider} from "../context/UserContext";

// const setDevSessionCookie = () => {
//   // alert('개발 쿠키 설정 들어와');
//   // console.log(process.env.REACT_APP_ENV);

//   if (process.env.REACT_APP_ENV === "development") {
//     // alert('개발 쿠키 설정');
//     const account = localStorage.getItem("account");
//     const auth_level = localStorage.getItem("auth_level");

//     if (account && auth_level) {
//       const sessionData = JSON.stringify({ account, auth_level });
//       document.cookie = `devSession=${encodeURIComponent(sessionData)}; path=/; max-age=3600`; // 1시간 유지
//       // alert('개발 쿠키 설정 완료');
//     }
//   }
// };

function ProtectedRoute({ element }) {
  const { isLoggedIn, authority, deviceId, deviceIdLoading} = useUser();
  // const navigate = useNavigate(); 
  // const [isSessionValid, setIsSessionValid] = useState(null); // 초기 상태: null
  if (deviceIdLoading) {
    return <div>Loading...</div>;
  }
  console.log('renderroutes', !isLoggedIn, (!deviceId || deviceId === "null"))
  if (!isLoggedIn || (!deviceId || deviceId === "null")) {
    return <Navigate to="/login" />;
  }
  return element;
}

function AppRoutes() {
  // setDevSessionCookie(); // 개발환경 세션

  return (
    <UserProvider>
      <Router>
        <InnerAppRoutes/>
      </Router>
    </UserProvider>
  );
}


function InnerAppRoutes() {
  const location = useLocation(); // 이제 Router 컨텍스트 안에서 호출 가능
  const { isLoggedIn, authority, deviceId, deviceIdLoading} = useUser();
  // alert((!deviceId || deviceId === "null") );
  // alert(isLoggedIn.toString());
  if (deviceIdLoading) {
    return <div>Loading...</div>;
  }
  console.log('device id is :', deviceId);
  console.log('device condition is : ', (!deviceId || deviceId === "null"));

  const isHeaderPage = pageConfig.protectedPages.some(
    (page) => page.path === location.pathname
  ) || mainMenus.some((page) => page.path === location.pathname);
  const renderRoutes = (menuList) => {
    return menuList.map(({ path, element, lowerMenu }) => (
      <React.Fragment key={path}>
        {/* 메인 메뉴 Route */}
        <Route path={path} element={<ProtectedRoute element={element} />} />

        {/* 하위 메뉴 Route */}
        {/* {lowerMenu && renderRoutes(lowerMenu)} */}
      </React.Fragment>
    ));
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        {isHeaderPage && <Header />}
        <Routes>
          <Route path="/installSetting" element={<InstallSettings />}/>
          <Route
            path="/login"
            element={isLoggedIn ? ((!deviceId || deviceId === "null") ? <Navigate to="/installSetting" /> : <Navigate to="/main"/>) : <Login />}
          />
          {/* (보호)메뉴 리스트 */}
          {renderRoutes(mainMenus)}
          {/* 보호 페이지 리스트 */}
          {renderRoutes(pageConfig.protectedPages)}
          {/* 일반 페이지 리스트 */}

          {pageConfig.publicPages.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: "1440px",
    height: "100vh",
    display: "flex",
    flexDirection: "row",
    justifyContent: "center"
  },
  content: {
    flex: 1,
    // padding: "1rem",
    // width: "1440px",
    // height: "100vh",
    backgroundColor: "white",
    display: "flex",
    flexDirection: "column",
  },
};

export default AppRoutes;


// 로그인 상태 확인 함수
// const isLoggedIn = () => localStorage.getItem("isLoggedIn") === "true";

// function ProtectedRoute({element}){
//   return isLoggedIn() ? element : <Navigate to="/login"/>;
// }

// function AppRoutes() {
//   return (
//     <Router>
//       <InnerAppRoutes /> {/* useLocation을 InnerAppRoutes로 이동 */}
//     </Router>
//   );
// }
