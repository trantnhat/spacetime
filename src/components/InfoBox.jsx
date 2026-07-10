import React, {useState, useEffect} from "react"
import apiCall from "../utils/APICall";

function InfoBox({style, title, infos, inputs, onSubmit}){
  const [isOpened, setIsOpened] = useState(false);
  const [formData, setFormData] = useState(
    inputs
      ? inputs.reduce((acc, input) => {
          acc[input.key] = input.value; // 각 입력 필드의 초기값 설정
          return acc;
        }, {})
      : {}
  );
  useEffect(() => {
    if (!inputs || inputs.length === 0) return;
  
    inputs.forEach((input) => {
      if (input.key === "group_level1") {
        setLevel1List(input.options || []);
      } else if (input.key === "group_level2") {
        setLevel2List(input.options || []);
      } else if (input.key === "group_level3") {
        setLevel3List(input.options || []);
      }
    });
  }, [inputs]);
  const [level1List, setLevel1List] = useState([]); // 공장 리스트
  const [loadingLevel1, setLoadingLevel1] = useState(false); // 공장 로딩 상태
  const [level2List, setLevel2List] = useState([]); // Level2 리스트
  const [loadingLevel2, setLoadingLevel2] = useState(false); // Level2 로딩 상태
  const [level3List, setLevel3List] = useState([]); // Level3 리스트
  const [loadingLevel3, setLoadingLevel3] = useState(false); // Level3 로딩 상태

  const handleLevel1Change = async (selectedLevel1) => {
    setFormData((prev) => ({ ...prev, group_level1: selectedLevel1, group_level2: "", group_level3: "" }));

    // const selectedLevel1 = e.target.value;
  
    // setForm({ ...form, level1: selectedLevel1, level2: "", level3: "" });
  
    if (selectedLevel1) {
      setLoadingLevel2(true);  
      try {
        const result = await apiCall({
          address: `users/getLevel2List`,
          method: "POST",
          body: JSON.stringify({ level1: selectedLevel1 }),
          credentials: "include",
        });
        // console.log(result);
        if(result.success){
          setLevel2List(result.values || []);
        }else{
          throw new Error("Failed to fetch level2 list");
        }
        // const data = await response.json();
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

  const handleLevel2Change = async (selectedLevel2) => {
    setFormData((prev) => ({ ...prev, group_level2: selectedLevel2, group_level3: "" }));
  
    if (selectedLevel2) {
      setLoadingLevel3(true);
  
      try {
        const result = await apiCall({
          address: `users/getLevel3List`,
          method: "POST",
          body: JSON.stringify({ level2: selectedLevel2 }),
          credentials: "include",
        });
        if(result.success){
          setLevel3List(result.values || []);
        }else{
          throw new Error("Failed to fetch level3 list");
        }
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

  const handleLevel3Change = async (selectedLevel3) => {
    setFormData((prev) => ({ ...prev, group_level3: selectedLevel3 }));
  };


  const handleToggle = () => {
    setIsOpened(!isOpened);
  };
  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
     // 선택에 따라 각각의 핸들러 실행
    if (key === "group_level1") {
      handleLevel1Change(value);
    } else if (key === "group_level2") {
      handleLevel2Change(value);
    } else if (key === "group_level3") {
      handleLevel3Change(value);
    }
  };
  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(formData); // 부모 컴포넌트에 데이터 전달
    }
  };

  const testTitle = "테스트";
  const testInfos = [
    { head: "테스트1", contents: "테스트5" },
    { head: "테스트2", contents: "테스트6" },
    { head: "테스트3", contents: "테스트7" },
    { head: "테스트4", contents: "테스트8" },
  ]

  const currentTitle = title ?? testTitle;
  const currentInfos = infos && infos.length > 0 ? infos : testInfos;

  console.log(formData);
  console.log(inputs);

  return(
    <div style={styles.trayBox}>
      <div style={styles.trayHead} onClick={handleToggle}>
        <div style={{...styles.arrow, transform: isOpened ? "rotate(90deg)" : "rotate(0deg)"}}></div>
        <h3 style={styles.trayHeadText}>{currentTitle}</h3>
      </div>
      <div style={{...styles.trayBoxList, 
        maxHeight: isOpened ? "500px" : "0",
        padding: isOpened ? "10px" : "0 10px",
      }}>
        {infos && currentInfos.map((info, index) => (
          <div key={index} style={styles.lowerBox}>
            <h4 style={styles.lowerBoxHeader}>{info.head}</h4>
            <p style={{ ...styles.lowerBoxContent, whiteSpace: "pre-line" }}>
              {Array.isArray(info.contents) ? info.contents.join("\n") : info.contents}
            </p>
          </div>
        ))}
        {inputs && inputs
          .filter(({key}) => key !== "_id")//_id 필터링
          .map((input, index) => (
            input.type === "hidden" ? null : (
            <div key={index} style={styles.lowerBox}>
              <h4 style={styles.lowerBoxHeader}>{input.head}</h4>
              {input.type === "text" ? (
                <input type="text" id={input.key} placeholder={input.placeholder} style={styles.lowerBoxContent}
                  value={formData[input.key] || ""}
                  onChange={(e) => handleChange(input.key, e.target.value)} />
              ) : (
                <select id={input.key} style={styles.lowerBoxContent} 
                  value={formData[input.key] || ""}
                  onChange={(e) => handleChange(input.key, e.target.value)}>
                    <option value={""} disabled>{input.head}</option>
                    {/* 조건에 따라 옵션 소스를 다르게 처리 */}
                    {(input.key === "group_level1"
                      ? level1List
                      : input.key === "group_level2"
                      ? level2List
                      : input.key === "group_level3"
                      ? level3List
                      : input.options || []
                    ).map((option, idx) => (
                      <option key={idx} value={option._id}>
                        {option.name}
                      </option>
                    ))}
                </select>
              )}
            </div>
          )
        ))}
        {inputs && (
          <button onClick={handleSubmit} style={styles.submitButton}>
            {formData["_id"] ? "제출" : "등록"}
          </button>
        )}
      </div>
    </div>
  );
}

const styles={
  trayBox: {
    minHeight: "250px",
    margin: "20px 50px",
    borderTopRightRadius: "20px",
  },
  trayHead: {
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    backgroundColor: "black",
    padding: "10px",
    borderTopRightRadius: "15px",
  },
  trayHeadText: {
    fontSize: "25px",
    color: "white",
  },
  arrow: {
    width: "15px",
    height: "15px",
    backgroundColor: "#4CAF50",
    clipPath: "polygon(100% 50%, 0% 0%, 0% 100%)",
    transition: "transform 0.3s ease",
    marginRight: "10px",
  },
  trayBoxList: {
    overflow: "hidden",
    transition: "max-height 0.3s ease, padding 0.3s ease",
    border: "2px solid black",
  },
  lowerBox: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
  },
  lowerBoxHeader: {
    marginRight: "15px",
    fontSize: "20px",
  },
  lowerBoxContent: {
    fontSize: "18px",
  },
}

export default InfoBox;