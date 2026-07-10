import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import assets from "../assets/imgs/index";
import config from "../config/config";
import apiCall from "../utils/APICall";
import {useUser, UserProvider} from "../context/UserContext";

const NODE_URL = config.NODE_URL;


function InstallSettings() {
  const [error, setError] = useState("");
  const [form, setForm] = useState([]);
  // const [ deviceId, setDeviceId] = useState(null);
  const [companyList, setCompanyList] = useState([]); // 회사명 리스트 상태 추가
  const [loadingCompanies, setLoadingCompanies] = useState(true); // 회사 로딩 상태
  const [level1List, setLevel1List] = useState([]); // 공장 리스트
  const [loadingLevel1, setLoadingLevel1] = useState(false); // 공장 로딩 상태
  const [level2List, setLevel2List] = useState([]); // Level2 리스트
  const [loadingLevel2, setLoadingLevel2] = useState(false); // Level2 로딩 상태
  const [level3List, setLevel3List] = useState([]); // Level3 리스트
  const [loadingLevel3, setLoadingLevel3] = useState(false); // Level3 로딩 상태
  const {setDeviceId} = useUser();
  
  
  const [isAutoLoginChecked, setIsAutoLoginChecked] = useState(false);

  // console.log(window.electronAPI);
  const openExternalLink = (url) => {
    window.electronAPI.openExternal(url);
  };

  const navigate = useNavigate();

  const handleDeviceIdChange = (newDeviceId) =>{
    if(window.electron && window.electron.setDeviceId){
      console.log('new Id is ', newDeviceId);
      window.electron.setDeviceId(newDeviceId);
    }
  }
  useEffect(() => {
    // 컴포넌트가 마운트될 때 회사 리스트를 불러오는 함수
    const fetchCompanyList = async () => {
      try {
        const response = await fetch(`${NODE_URL}/api/users/getCompanyList`);
        if (!response.ok) {
          throw new Error("Failed to fetch company list");
        }
        const data = await response.json();
        setCompanyList(data.companies || []); // 서버에서 받은 회사 리스트 저장
        setLoadingCompanies(false); // 로딩 완료
      } catch (error) {
        console.error("Error fetching company list:", error);
        setLoadingCompanies(false); // 로딩 완료 (오류 발생 시)
      }
    };

    fetchCompanyList();
  }, []);

  const handleCompanyChange = async (e) => {
    const selectedCompanyId = e.target.value;

    // 폼에 선택된 회사 ID를 업데이트
    setForm({ ...form, company: selectedCompanyId, factory: "" });

    if (selectedCompanyId) {
      // 공장 데이터를 가져오기 전 로딩 상태 설정
      setLoadingLevel1(true);

      try {
        // 공장 리스트 요청
        const response = await fetch(`${NODE_URL}/api/users/getLevel1List`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ company: selectedCompanyId }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch level1 list");
        }

        const data = await response.json();

        console.log(data);

        setLevel1List(data.values || []); // 서버에서 받은 공장 리스트 저장
      } catch (error) {
        console.error("Error fetching level1 list:", error);
        setLevel1List([]); // 오류 시 공장 리스트 초기화
      } finally {
        setLoadingLevel1(false); // 로딩 완료
      }
    } else {
      // 선택 취소 시 공장 리스트 초기화
      setLevel1List([]);
      setLoadingLevel1(false);
    }
  };

  const handleLevel1Change = async (e) => {
    const selectedLevel1 = e.target.value;
  
    setForm({ ...form, level1: selectedLevel1, level2: "", level3: "" });
  
    if (selectedLevel1) {
      setLoadingLevel2(true);
  
      try {
        const response = await fetch(`${NODE_URL}/api/users/getLevel2List`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ level1: selectedLevel1 }),
        });
  
        if (!response.ok) {
          throw new Error("Failed to fetch level2 list");
        }
  
        const data = await response.json();
        setLevel2List(data.values || []); // 서버에서 받은 Level2 리스트 저장
      } catch (error) {
        console.error("Error fetching level2 list:", error);
        setLevel2List([]); // 오류 시 Level2 리스트 초기화
      } finally {
        setLoadingLevel2(false);
      }
    } else {
      setLevel2List([]);
      setLevel3List([]);
      setLoadingLevel2(false);
    }
  };

  const handleLevel2Change = async (e) => {
    const selectedLevel2 = e.target.value;
  
    setForm({ ...form, level2: selectedLevel2, level3: "" });
  
    if (selectedLevel2) {
      setLoadingLevel3(true);
  
      try {
        const response = await fetch(`${NODE_URL}/api/users/getLevel3List`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ level2: selectedLevel2 }),
        });
  
        if (!response.ok) {
          throw new Error("Failed to fetch level3 list");
        }
  
        const data = await response.json();
        setLevel3List(data.values || []); // 서버에서 받은 Level3 리스트 저장
      } catch (error) {
        console.error("Error fetching level3 list:", error);
        setLevel3List([]); // 오류 시 Level3 리스트 초기화
      } finally {
        setLoadingLevel3(false);
      }
    } else {
      setLevel3List([]);
      setLoadingLevel3(false);
    }
  };

  const handleLevel3Change = async (e) => {
    const selectedLevel3 = e.target.value;
  
    setForm({ ...form, level3: selectedLevel3 });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };
  const getCurrentTime = () => {
    const now = new Date();
    const offset = 9 * 60; // KST (UTC+9)
    const kstTime = new Date(now.getTime() + offset * 60 * 1000);
    return {
      kstTime: kstTime.toISOString(),
      unixTime: Math.floor(kstTime.getTime()), // 초 단위 Unix 시간
    };
  };

  useEffect(() => {
    console.log('electron 구문', window.electron,);
    if (window.electron && window.electron.getNetworkInfo) {
      console.log('if문 안으로 들어옴');
      window.electron.getNetworkInfo().then((networkInfo) => {
        console.log('networkInfo문 안으로 들어옴', networkInfo);
        setForm((prev) => ({
          ...prev,
          ip: networkInfo.networkDetails[0]?.ip || "",
          publicIP: networkInfo.publicIP || "",
          mac : networkInfo.networkDetails[0]?.mac || "",
          subnetmask : networkInfo.networkDetails[0]?.subnetmask || "",
          defaultGateway : networkInfo.defaultGateway || "",
          dns : networkInfo.dnsServers || "",
        }));
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    const { kstTime, unixTime } = getCurrentTime();

    e.preventDefault();
    if(form.ip === ""){
      alert("IP를 입력하세요.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      alert("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    let fileSession = null;
    if (window.electron && window.electron.getSession) { // E27
      fileSession = await window.electron.getSession();
    }

    try {
      const result = await apiCall({
        address: `device/getDeviceId`,
        method: "POST",
        credentials: "include",
        body: JSON.stringify({
          name: form.name,
          ip: form.ip,
          publicIP: form.publicIP,
          mac: form.mac,
          subnetmask: form.subnetmask,
          defaultGateway : form.defaultGateway,
          dns : form.dns,
          publicIP: form.publicIP,
          company: form.company,
          level1: form.level1,
          level2: form.level2,
          level3: form.level3,
          owner: fileSession.account,//#E27
          equipment_text : form.equipment_text //[[T5]]
        }),
        secured: true,
      });

      console.log("base setting is ", result, );
      if(result){
        const hit = result;
        if(hit.success){
          handleDeviceIdChange(hit._id);
          setDeviceId(hit._id);
          console.log('response id is ', hit._id);
          alert(hit.message);
          navigate("/main");
        }else{
          alert(hit.message);
        }
      }
    }catch(error){
      console.error("Error fetching settings data:", error);
    }

    // console.log(form);
  };


  return (
    <div style={styles.body}>
      <Logo style={styles.logo}/>
      <form style={styles.form} onSubmit={handleSubmit}>
      <div style={styles.inputGroup}>
          <label style={styles.label}>Equipment Code</label>
          <input
            type="text"
            name="name"
            style={styles.input}
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Equipment Name</label>
          <input
            type="text"
            name="equipment_text"
            style={styles.input}
            value={form.equipment_text}
            onChange={handleChange}
            required
          />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Local IP</label>
          <input
            type="text"
            name="ip"
            style={styles.input}
            value={form.ip}
            onChange={handleChange}
            required
          />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Company</label>
          {loadingCompanies ? (
            <p>Loading company list...</p>
          ) : (
            <select
              name="company"
              style={styles.input}
              value={form.company}
              onChange={handleCompanyChange}
              required
            >
              <option value="">Select Company</option>
              {companyList.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Factory Name</label>
          {loadingLevel1 ? (
            <p>Loading factory list...</p>
          ) : (
            <select
              name="level1"
              style={styles.input}
              value={form.level1}
              onChange={handleLevel1Change}
              required
            >
              <option value="">Select Factory</option>
              {level1List.map((level1) => (
                <option key={level1._id} value={level1._id}>
                  {level1.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Department Name</label>
          {loadingLevel2 ? (
            <p>Loading level2 list...</p>
          ) : (
            <select
              name="level2"
              style={styles.input}
              value={form.level2}
              onChange={handleLevel2Change} // Level2 변경 이벤트 추가
              required
            >
              <option value="">Select Department</option>
              {level2List.map((level2) => (
                <option key={level2._id} value={level2._id}>
                  {level2.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Line Code</label>
          {loadingLevel3 ? (
            <p>Loading level3 list...</p>
          ) : (
            <select
              name="level3"
              style={styles.input}
              value={form.level3}
              onChange={handleLevel3Change} // Level3 변경 이벤트 추가
              required
            >
              <option value="">Select Line</option>
              {level3List.map((level3) => (
                <option key={level3._id} value={level3._id}>
                  {level3.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <button
          type="submit"
          style={styles.button}
          onMouseOver={(e) => (e.target.style.backgroundColor = styles.buttonHover.backgroundColor)}
          onMouseOut={(e) => (e.target.style.backgroundColor = styles.button.backgroundColor)}
        >
          Register
        </button>
      </form>
    </div>
  );
}

const styles = {
  body: {position: "relative", height: "100vh", display: "flex", justifyContent: "center", alignItems: "center"},
  logo: { position: "absolute", top:"50px", left: "50px"},
  form: {
    display: "flex",
    flexDirection: "column",
    width: "300px",
    margin: "0 auto",
    fontFamily: "Arial, sans-serif",
  },
  inputGroup: {
    marginBottom: "15px",
  },
  label: {
    display: "block",
    marginBottom: "5px",
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    padding: "8px",
    boxSizing: "border-box",
  },
  button: {
    padding: "10px",
    backgroundColor: "black",
    color: "white",
    border: "none",
    cursor: "pointer",
  },
  buttonHover: {
    backgroundColor: "#333333",
  },
}


export default InstallSettings;