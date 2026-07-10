import React from "react";
import { Link } from "react-router-dom";
import assets from "../assets/imgs";


function BriefBoard({title, contents, style}){
  const testTitle = '공지사항';
  const testContents =[
    {title: "오늘은 6시까지 일합니다.", id: "5"},
    {title: "내일은 야근 합니다.", id: "8"},
  ];

  const currentTitle = title ? title : testTitle;
  const currentContents = contents && contents.length > 0 ? contents : testContents;

  const numberOfContents = currentContents.length;
  
  return(
    <div style={{...style}}>
      <div style={styles.header}>
        <div style={styles.title}>{currentTitle} ({numberOfContents})</div>
        <div style={styles.more}>더보기</div>
      </div>
      <ul style={styles.contentsTable}>
        {currentContents
          .sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10)) // id를 기준으로 정렬
          .map((item, colIndex) => (
            <Link key={colIndex} style={styles.contents} to={""}>
              {item.title}
            </Link>
          ))}
      </ul>
    </div>
  );
}
const styles ={
  header:{
    display:"flex",
    position:"relative",
    marginBottom: "10px"
  },
  title:{
    display:"flex",
    justifyContent:"center",
    alignItems: "center",
    fontSize: "17px",
    flex:"1"
  },
  more:{
    display:"flex",
    justifyContent:"center",
    alignItems: "center",
    fontSize: "15px",
    position:"absolute",
    right:"10%", top:"5px",
    cursor:"pointer"
  },
  contentsTable:{
    display:"flex",
    justifyContent:"center",
    alignItems: "center",
    flexDirection: "column",
    gap:"5px"
  },
  contents:{
    display:"flex",
    justifyContent:"center",
    alignItems: "center",
    color:"black"
  }
}

export default BriefBoard;