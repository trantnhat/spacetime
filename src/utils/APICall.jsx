import config from "../config/config";
import { getLang, tGlobal } from '../context/LangContext';
const NODE_URL = config.NODE_URL;

const fetchApi = async ({address, method = "POST", body = null, headers = null, credentials = null, secured = false}) => {
  const lang = getLang();
  const t = tGlobal;
  try {
    let updated_by = "";
    let memo = "";

    let fileSession = null; 

    if (window.electron && window.electron.getSession) {
      fileSession = await window.electron.getSession();
    }

    if(secured){
      //설치파일만 호출하는 부분

      const authData = await showAuthPopup();
      const authResponse = await fetch(`${NODE_URL}/api/auth/userCheck`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept-Language": lang },
        body: JSON.stringify({ account: authData.user, password: authData.password, fileSession : fileSession}),
        credentials: "include",
      });
      const authResult = await authResponse.json();
      if (!authResult.success) throw new Error("인증 실패");
      updated_by = authData.user;
      memo = authData.reason;
    }
    console.log('this call is', address);

    let sendBody = secured ? JSON.stringify({...JSON.parse(body || "{}"), updated_by, memo,}) : body;

    if(credentials){
      method = "POST";
      sendBody = JSON.stringify({...JSON.parse(sendBody || "{}"), fileSession: fileSession});
    }
    const fetchOptions = {
      method,      
      headers: {
      ...(headers || { "Content-Type": "application/json" }),
        "Accept-Language": lang,
      }, // headers가 없으면 기본값 적용 
      body : sendBody,
    };
    if(credentials){
      fetchOptions.credentials = credentials;
    }
    console.log(address, '& ', sendBody);

    const response = await fetch(`${NODE_URL}/api/${address}`, fetchOptions);

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;

      try {
        const errorData = await response.json();
        errorMessage += `, message: ${errorData.message}`;
        alert(errorMessage);
        return null;
      } catch (jsonError) {
        // JSON 파싱 실패 시 기본 메시지 사용
      }

      // 400~404 범위에 대한 사용자 친화적인 메시지 처리
      switch (response.status) {
        case 400:
          alert(t("error_400"));
          break;
        case 401:
          alert(t("error_401"));
          break;
        case 403:
          alert(t("error_403"));
          break;
        case 404:
          alert(t("error_404"));
          break;
        default:
          alert(errorMessage);
      }
      return null; // 호출한 곳에서는 응답을 받지 않도록 `null` 반환
    }
    // const test = await response.json();
    // console.log(test);
    // return test;

    return await response.json(); // 정상 응답 시 JSON 데이터 반환
  } catch (error) {
    if (error.message === "AUTH_CANCELLED") {
      console.warn("사용자가 인증을 취소했습니다.");
      alert("인증이 취소되었습니다.");
      return { error: "AUTH_CANCELLED" }; // 별도의 리턴 값
    }
    console.error("API 요청 실패:", error.message);
    alert("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    return null; // 호출한 곳에서는 응답을 받지 않도록 `null` 반환
  }
};

const showAuthPopup = () => {
  
  const lang = getLang();
  const t = tGlobal;
  return new Promise((resolve, reject) => {
    // 팝업 생성
    const popup = document.createElement("div");
    popup.innerHTML = `
      <div style="position:fixed;top:50%;left:50%;transform:translate(-50%, -50%);background:white;padding:20px;border:1px solid black;z-index:1000">
        <label>${t('account')}: <input id="auth-user" type="text" /></label><br/>
        <label>${t('password')}: <input id="auth-password" type="password" /></label><br/>
        <label>${t('reason')}: <input id="auth-reason" type="text" /></label><br/>
        <button id="auth-submit">${t('confirm')}</button>
        <button id="auth-cancel">${t('cancel')}</button>
      </div>
    `;
    document.body.appendChild(popup);

    document.getElementById("auth-submit").onclick = () => {
      const user = document.getElementById("auth-user").value;
      const password = document.getElementById("auth-password").value;
      const reason = document.getElementById("auth-reason").value;
      document.body.removeChild(popup);
      resolve({ user, password, reason });
    };

    document.getElementById("auth-cancel").onclick = () => {
      document.body.removeChild(popup);
      reject(new Error("AUTH_CANCELLED")); // 커스텀 에러 메시지
    };
  });
};

export default fetchApi;