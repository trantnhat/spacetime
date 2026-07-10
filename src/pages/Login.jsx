import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import assets from "../assets/imgs/index";
import config from "../config/config";
import {useUser} from "../context/UserContext";
const NODE_URL = config.NODE_URL;

function Login() {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isAutoLoginChecked, setIsAutoLoginChecked] = useState(false);
  const {setIsLoggedIn} = useUser();

  // console.log(window.electronAPI);
  const openExternalLink = (url) => {
    window.electronAPI.openExternal(url);
  };

  const navigate = useNavigate();

  const handleLogin = async (e) =>  {
    e.preventDefault();
    // console.log('로그인 입력됨');

    try {
      // OpenSearch에서 사용자 문서 조회
      const response = await fetch(`${NODE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          account: account,
          password: password,
        }),
      });
      console.log(response);
  
      if (response.ok) {
        const data = await response.json();
        // alert(data.username); // 로그인 성공 메시지
        // alert(data.auth_level); // 로그인 성공 메시지

        

        setTimeout(() => {
          setIsLoggedIn(true);
          localStorage.setItem("isLoggedIn", "true"); // 로그인 상태 저장

          //개발환경 쿠키
          localStorage.setItem("account", data.username);
          localStorage.setItem("auth_level", data.auth_level);

          console.log(window.electron); // null, undefined, object 중 뭐인지
          console.log(typeof window.electron?.setSession); // "function"이면 정상

          if (window.electron && typeof window.electron.setSession === "function") {
            window.electron.setSession({account: data.username, auth_level: data.auth_level});
          }

          // window.location.reload();
        }, 1000);  // 페이지 리로드 또는 리다이렉션
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (error) {
      console.error("Error:", error);
      setError("오류가 발생했습니다. 콘솔을 확인하세요.");
    }
  };

  const handleAutoLoginCheck = (event) => {
    setIsAutoLoginChecked(event.target.checked);
  };

  return (
    <div style={styles.divBody}>
      <Logo style={styles.logo}/>
      <div style={styles.loginSection}>
        <img src={assets.images.logo_customer} style={styles.logo_customer}/>
        <form style={styles.divLoginColumn} onSubmit={handleLogin}>
          <div style={styles.divLoginColumnBody}>
            {/* 오류 메시지 표시 */}
            {error && (
              <p style={{ color: "red", fontSize: "14px", marginBottom: "16px" }}>
                {error}
              </p>
            )}

            <div style={styles.divLoginInput}>
              <h3 style={styles.loginLabel}>아이디</h3>
              <input
                style={styles.inputLoginInput}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="id"
              />
            </div>
            <div style={styles.divLoginInput}>
              <h3 style={styles.loginLabel}>비밀번호</h3>
              <input
                style={styles.inputLoginInput}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Password"
              />
            </div>
            <button type="submit" style={styles.btnLogin}>
              로그인
            </button>
          </div>
        </form>
        <div style={styles.divLoginColumnFoot}>
          <div style={styles.divLoginColumnFootLeft}>
            <label>
              <input
                type="checkbox"
                checked = {isAutoLoginChecked}
                onChange={handleAutoLoginCheck}
                style={{cursor:"pointer"}}
              />
              ID 기억하기
            </label>
          </div>
          <div style={styles.divLoginColumnFootRight}>
            <Link to={""} style={styles.divLoginColumnFootP}>계정 찾기</Link>
            <span
              onClick={() => openExternalLink(`${NODE_URL}/passwordReset`)}
              style={styles.divLoginColumnFootP}
            >
              비밀번호 찾기
            </span>
            <span
              onClick={() => openExternalLink(`${NODE_URL}/join`)}
              style={styles.divLoginColumnFootP}
            >
              회원가입하기
            </span>
          </div>          
        </div>
      </div>
    </div>

    // <div style={styles.container}>
    //   <form style={styles.form} onSubmit={handleLogin}>
    //     <h2>로그인</h2>
    //     {error && <p style={{ color: "red" }}>{error}</p>}
    //     <div style={styles.inputGroup}>
    //       <label>Email</label>
    //       <input
    //         type="text"
    //         value={email}
    //         onChange={(e) => setEmail(e.target.value)}
    //         placeholder="이메일 입력"
    //         required
    //       />
    //     </div>
    //     <div style={styles.inputGroup}>
    //       <label>Password</label>
    //       <input
    //         type="password"
    //         value={password}
    //         onChange={(e) => setPassword(e.target.value)}
    //         placeholder="비밀번호 입력"
    //         required
    //       />
    //     </div>
    //     <button type="submit" style={styles.button}>로그인</button>
    //   </form>
    // </div>
  );
}

const input ={
  boxSizing : "border-box"
}

const styles = {
  divBody: {
    display: "flex", width: "1440px", flexDirection: "column",
    height: "100vh", position: "relative", alignItems: "center", justifyContent: "center"
  },
  logo: { position: "absolute", top:"50px", left: "50px"},
  logo_customer: {width: "400px", marginBottom: "50px"},
  imgs: {
    width: "50%",
    height: "auto",
  },
  loginLeft: {
    width: "50%",
    backgroundColor: "#6470dd",
    height: "100%",
    position: "relative",
  },
  loginRight: {
    backgroundColor: "white",
    width: "50%",
    height: "100%",
    borderRadius: "0px 24px 24px 0px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 4px 12.6px 0px rgba(90, 87, 93, 0.14)",
  },
  loginSection: {
    display:"flex",
    flexDirection:"column",
    alignItems: "center",
  },
  divLoginColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "44px",
    width: "720px",
    marginBottom: "50px"
  },
  divLoginColumnBody: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  divLoginInput: {
    ...input,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    alignSelf: "stretch",
    overflow: "hidden",
  },
  loginLabel: {
    color: "#232323",
    fontFamily: "Pretendard-SemiBold, sans-serif",
    fontSize: "30px",
    lineHeight: "20px",
    fontWeight: 500,
  },
  inputLoginInput: {
    ...input,
    background: "#ffffff",
    borderRadius: "8px",
    height: "80px",
    borderStyle: "solid",
    borderColor: "#dddde2",
    borderWidth: "1px",
    padding: "16px",
    fontSize: '30px',
    width: "70%",
  },
  btnLogin: {
    background: "black",
    borderRadius: "8px",
    padding: "12px",
    display: "flex",
    gap: "10px",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    color: "white",
    fontFamily: "Pretendard-SemiBold, sans-serif",
    fontSize: "16px",
    lineHeight: "24px",
    fontWeight: 600,
    cursor: "pointer",
  },
  divLoginColumnFoot: {
    display: "flex",
    gap: "24px",
    width: "100%",
    justifyContent: "space-between"

  },
  divLoginColumnFootRight:{
    display:"flex",
    flexDirection:"column",
    gap:"5px"
  },
  divLoginColumnFootP: {
    color: "#515052",
    fontFamily: "Pretendard",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 500,
    lineHeight: "21px",
    cursor: "pointer",
  },


  container: { display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" },
  form: { backgroundColor: "#fff", padding: "2rem", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" },
  inputGroup: { marginBottom: "1rem" },
};

export default Login;