import React from "react";
import { Link, useLocation } from "react-router-dom";
import mainMenus from "../config/menuConfig";
import Logo from "../components/Logo";
import ClockHead from "../components/ClockHead";
import assets from "../assets/imgs/index";
import { useApp } from "../context/AppContext";
import { useUser } from "../context/UserContext";
import apiCall from "../utils/APICall";

function Header() {
  const location = useLocation();
  const { setIsLoggedIn } = useUser();  
  
  // const navigate = useNavigate();
  const { version, appName } = useApp(); // 전역 변수 가져오기


  const handleLogout = async () => {
    try {
      const result = await apiCall({
        address: `auth/logout`,
        method: "GET",
        credentials: "include",
      });
      // const response = await fetch(`${NODE_URL}/api/auth/logout`, {
      //   method: "GET",
      //   credentials: "include", // 쿠키 포함
      // });
      // 개발 환경 쿠키 삭제
      setIsLoggedIn(false);
      document.cookie = "devSession=; path=/; max-age=0;";
      localStorage.removeItem("account");
      localStorage.removeItem("auth_level");
      localStorage.removeItem("isLoggedIn");

      //파일 환경 쿠키 삭제
      if (window.electron && window.electron.setSession) {
        window.electron.setSession(null);
      }

      console.log(result);
      
      // 개발 환경 쿠키 삭제 끝
  
      if (result) {        
        // const data = await response.json();
        // console.log(data.message);

        // localStorage.removeItem("isLoggedIn");
        window.location.reload();
      } else {
        console.error("Error logout:", result.message);
        return false;
      }
    } catch (error) {
      console.error("Error logout:", error);
      return false;
    }
    console.log('logout is clicked');
    // navigate("/login");
  };  

  return (
    <header style={styles.header}>
      <div style={styles.menuContent}>
        <Logo />
        <nav style={styles.navStyle}>
          <p>v. {version}</p>
          <ul style={styles.navList}>
            {mainMenus
              .filter((_, index) => index !== 0)
              .map(({path, label}, index) =>(            
                <li key={path}>
                <Link to={path} style={styles.menuLine}>
                  {label}
                  <div style={styles.activeIndicator1} />
                </Link>
              </li>
            ))}
            <button onClick={handleLogout} style={styles.logout}>로그아웃
            </button>
          </ul>
        </nav>
      </div>
      <ClockHead/>      
    </header>
  );
}

const styles = {
  header: { backgroundColor: "white", padding: "21.5px 30px", display:"flex", alignItems: "center", flexDirection: "column"},
  navStyle:{display:"flex", alignItems:"center", gap:"15px"},
  navList: { display: "flex", listStyle: "none", justifyContent: "flex-start", gap: "28px" },
  menuContent: {display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%"},
  menuLine: {color: "black"},
  logout: {backgroundColor: "white", border: "0px",fontSize: "15px", fontDecoration : "underline", cursor: "pointer" }
};

export default Header;