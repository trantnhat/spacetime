import React, {useEffect, useState} from "react";
import assets from "../assets/imgs";
import InfoBox from "../components/InfoBox";
import { useLocation } from "react-router-dom";
import apiCall from "../utils/APICall";
import { useUser } from "../context/UserContext";
import { useApp } from "../context/AppContext";

function UtilScreen(){
  const location = useLocation();
  const [ deviceId, setDeviceId] = useState(null);
  const { authority } = useUser();  
  const { ntpServer } = useApp();

  // const [settingValues, setSettingValues]= useState([]);
  const [settings, setSettings] = useState({
    title: "Update Setting",
    inputs: [
      { key: "_id", value : ""},
      { head: "Equipment Code", type: "text", placeholder: "", key: "name", value: '' },
      { head: "Equipment Name", type: "text", placeholder: "", key: "equipment_text", value: '' },
      { head: "IP", type: "text", placeholder: "Please Input", key: "ip",value: "" },
      {
        head: "Factory Name",
        type: "select",
        options: [], 
        key: "group_level1",
        value: "",
      },
      {
        head: "Department Name",
        type: "select",
        options: [],
        key: "group_level2",
        value: "",
      },
      {
        head: "Line Code",
        type: "select",
        options: [],
        key: "group_level3",
        value: "",
      },
      {
        type: "hidden", key:"state", value:"0"
      },
      // { head: "License 인증", type: "text", placeholder: "라이센스 번호를 입력해 주세요", key:"state", value:"", },
    ],
  });
  
  const handleSettingsSubmit = async (formData) => {
    try{
      console.log('setting update', formData);
      if(deviceId){
        const result = await apiCall({
        address: `device/updateDevice`,
        method: "POST",
        body: JSON.stringify(formData),
        credentials: "include",
        secured: true,
      });
      console.log('setting update', result);
      if(result.success){
        alert('등록이 완료 되었습니다.');
      }else{
        alert('등록에 실패하였습니다.');
      }
      }else{
        const result = await apiCall({
          address: `device/updateDevice`,
          method: "POST",
          body: JSON.stringify(formData),
          credentials: "include",
          secured: true,
        });
        console.log('setting update', result);
        if(result.success){
          alert('업데이트가 완료 되었습니다.');
        }else{
          alert('업데이트에 실패하였습니다.');
        }
      }      
    }catch(error){
      console.error("Error fetching data:", error);
    }
    // 여기서 API 호출이나 추가 처리 로직을 작성합니다.
  };
  const [data, setData] = useState({
    standardTime: {
      title: "표준시간 상태",
      infos: [
        { key: 'ntpServer', head: "NTP 서버 주소", contents: `${ntpServer}` },
        { key: 'syncStatus', head: "Time Sync 상태", contents: "" },
        { key: 'timeZone', head: "표준 시간대", contents: "Seoul" },
        { key: 'state', head: "License", contents: "미등록" },
      ],
    },
    deviceInfo: {
      title: "단말기 정보",
      infos: [
        { key: 'name', head: "Equipment Code", contents: `미등록` },
        { key: 'equipment_text', head: "Equipment Name", contents: `미등록` },//[[T5]]
        { key: 'ip', head: "IP", contents: "" },
        { key: 'subnetMask', head: "Subnetmask", contents: "" },
        { key: 'mac', head: "MAC", contents: "" },
        { key: 'dns', head: "DNS", contents: "" },
      ],
    },
    affiliationInfo: {
      title: "소속 정보",
      infos: [
        { key: 'company', head: "회사명", contents: "", _id: "" },
        { key: 'group_level1', head: "공장명", contents: "", _id: "" },
        { key: 'group_level2', head: "부서명", contents: "", _id: "" },
        { key: 'group_level3', head: "라인명", contents: "", _id: "" },
        // { key: 'level3Code', head: "라인코드", contents: "SP" },
      ],
    },

  });
  const handleDeviceIdChange = (newDeviceId) => {
    setDeviceId(newDeviceId);
    // updateAppState("deviceId", newDeviceId);

    if (window.electron && window.electron.setDeviceId) {
      window.electron.setDeviceId(newDeviceId);
    }
  };  

  useEffect(() => {
    if (window.electron && window.electron.getDeviceId) {
      window.electron.getDeviceId().then((storedDeviceId) => {
        if (storedDeviceId) {
          setDeviceId(storedDeviceId);
          // updateAppState("deviceId", storedDeviceId);
        }
      });
    }
  }, []);
  
  useEffect(() => {
    console.log('electron 구문', window.electron,);
    if (window.electron && window.electron.getNetworkInfo) {
      console.log('if문 안으로 들어옴');
      window.electron.getNetworkInfo().then((networkInfo) => {
        console.log('networkInfo문 안으로 들어옴', networkInfo);
        setData((prev) => ({
          ...prev,
          deviceInfo: {
            ...prev.deviceInfo,
            infos: prev.deviceInfo.infos.map((info) => {
              switch (info.key) {
                case "ip":
                  return { ...info, contents: networkInfo.networkDetails[0]?.ip || "알 수 없음" };
                case "subnetMask":
                  return { ...info, contents: networkInfo.networkDetails[0]?.subnetMask || "알 수 없음" };
                case "mac":
                  return { ...info, contents: networkInfo.networkDetails[0]?.mac || "알 수 없음" };
                case "dns":
                  return { ...info, contents: networkInfo.dnsServers || "알 수 없음" };
                default:
                  return info;
              }
            }),
          },
        }));
      });
    }
  }, []);

  const [loading, setLoading] = useState(true);


  // API 호출 함수
  const fetchData = async () => {
    try {
      if(deviceId){
        console.log('fetch Start');
        const result = await apiCall({
          address: `device/getDeviceInfo`,
          method: "POST",
          body: JSON.stringify({ _id: deviceId }),
          credentials: "include",
        });
  
        // console.log(result.hits);
        if(result.hits && result.hits.length > 0){
          const hit = result.hits[0];
          setData((prev) =>({
            ...prev,
            standardTime: {
              ...prev.standardTime,
              infos: prev.standardTime.infos.map((info) => {
                switch (info.key) {
                  case 'ntpServer':
                    return {...info, contents: hit.ntpServer ||  ntpServer/*[[E35]]*/};
                  case "syncStatus":
                    return { ...info, contents: hit.sync ? "정상" : "비정상" };
                  case 'timezone':
                    return {...info, contents: hit.timeZone || ""};
                  case "state":
                    let stateText = "";
                    switch (hit.state) {
                      case 0:
                        stateText = "승인 대기중";
                        break;
                      case 1:
                        stateText = `정상 (${hit.expDate ? `${hit.expDate} 만료 예정` : '영구'})`;
                        break;
                      case 2:
                        stateText = `미사용`;
                        break;
                      case 3:
                        stateText = `폐기`;
                        break;
                      default:
                        stateText = "승인 대기중";
                    }
                    return { ...info, contents: stateText };
                  default:
                    return info; // 변경이 없는 경우 기본 값을 반환
                }
              }),
            },
            deviceInfo: {
              ...prev.deviceInfo,
              infos: prev.deviceInfo.infos.map((info) => {
                switch (info.key) {
                  case "name":
                    return { ...info, contents: hit.name || "" };
                  case "equipment_text":
                    return { ...info, contents: hit.equipment_text || "" };
                  case "ip":
                    return { ...info, contents: hit.ip || "" };
                  case "subnetMask":
                    return {...info, contents: hit.subnetMask || ""};
                  case "mac":
                    return {...info, contents: hit.mac || ""};
                  case "dns":
                    return {...info, contents: hit.dns || ""};
                  default:
                    return info;
                }
              }),
            },
            affiliationInfo: {
              ...prev.affiliationInfo,
              infos: prev.affiliationInfo.infos.map((info) => {
                switch (info.key) {                
                  case "company":
                    return {...info, contents: hit.company?.name || "", _id: hit.company?._id || "" };
                  case "group_level1":
                    return {...info, contents: hit.group_level1?.name || "", _id: hit.group_level1._id || "" };
                  case "group_level2":
                    return { ...info, contents: hit.group_level2?.name || "", _id: hit.group_level2?._id || ""  };
                  case "group_level3":
                    return { ...info, contents: hit.group_level3?.name || "", _id: hit.group_level3?._id || ""  };
                  // case "level3Code":
                  //   return { ...info, contents: hit.group_level3_code?.name || ""};
                  default:
                    return info;
                }
              }),
            },
          }));        
        }
        console.log('fetch done');
      }else{
        console.log('no device id');
      }     
    } catch (error) {
      console.error("Error fetching device data:", error);
      // setError(error.message); // 에러 메시지 저장
    } 
  };
  const fetchBaseSettings = async () =>{
    try {

      const result = await apiCall({
        address: `device/getDeviceSetting`,
        method: "POST",
        body: JSON.stringify({ _id: deviceId }),
        credentials: "include",
      });

      // console.log("base setting is ", result, );
      // console.log('settings are: ', settings);
      if(result){
        const hit = result;
        setSettings((prevSettings) => ({
          ...prevSettings,
          inputs: prevSettings.inputs.map((input) => {
            if (hit[input.key]) {
              return { ...input, options: hit[input.key] };
            }
            return input;
          }),
        }));
      }
    }catch(error){
      console.error("Error fetching settings data:", error);
    }
  }

  useEffect(() => {
    setSettings((prevSettings)=>{
      return {
        ...prevSettings,
        inputs: prevSettings.inputs.map((input) => {
          if (input.key === "_id") {
            return { ...input, value: deviceId };
          }
          return input;
        }),
      };
    });
    const fetchAllData = async () => {
      if(deviceId){
        setLoading(true); // 로딩 시작
  
        try {
          await Promise.all([fetchData(), fetchBaseSettings()]); // 두 개의 API 호출이 끝날 때까지 기다림
        } catch (error) {
          console.error("Error fetching data:", error);
        } finally {
          setLoading(false); // 모든 API 호출이 끝난 후 로딩 상태 해제
        }
      }else{
        setLoading(false);
      }      
    };  
    fetchAllData();
  }, [deviceId]);
  // useEffect(()=>{
  //   fetchData();
  // },[]);
  useEffect(()=>{
    setSettings((prevSettings) => ({
      ...prevSettings,
      inputs: (prevSettings.inputs || [])
      // .filter(({key}) => key !== "_id")//_id 필터링
      .map((input) => {
        if (input.key === "_id") {
          return input;
        }
  
        const isGroupLevel = ["group_level1", "group_level2", "group_level3"].includes(input.key);
        const source = isGroupLevel ? data.affiliationInfo?.infos : data.deviceInfo?.infos;

        const newValue = source?.find((info) => info.key === input.key)?.[isGroupLevel ? "_id" : "contents"] || "";
        
        // const newValue = data.deviceInfo.infos.find((info) => info.key === input.key)?.contents || "";
      
        return {
          ...input,
          value: newValue, // license만 빈 값 유지
        };
      }),
    }));
  }, [data]);

  useEffect(() => {
  if (!deviceId) return;

  const intervalId = setInterval(() => {
    console.log("⏱️ 5분마다 fetchData 실행");
    fetchData();
  }, 5*60*1000); // 300,000ms = 5분

  // 컴포넌트 언마운트 또는 deviceId 변경 시 타이머 정리
  return () => clearInterval(intervalId);
}, [deviceId]);

  return(
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={styles.container}>
          <div style={styles.halfDashBoard}>
            <InfoBox
              title={data.standardTime.title}
              infos={data.standardTime.infos}/>
            <InfoBox
              title={data.deviceInfo.title}
              infos={data.deviceInfo.infos}/>
          </div>
          <div style={styles.halfDashBoard}>
            <InfoBox
              title={data.affiliationInfo.title}
              infos={data.affiliationInfo.infos}/>
            <InfoBox
              title={settings.title}
              inputs={settings.inputs}
              onSubmit={handleSettingsSubmit}
              />        
          </div>      
        </div>
      )}
    </div>
  );
}

const styles ={
  container:{
    display: "flex",
    marginTop : "30px",
    justifyContent: "space-around",
    alignItems: "flex-start"
  },
  halfDashBoard:{
    width: "50%"
  }
}

export default UtilScreen;