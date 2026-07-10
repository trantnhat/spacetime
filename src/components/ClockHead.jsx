import React, {useState, useEffect} from "react";
import mainMenus from "../config/menuConfig";
import assets from "../assets/imgs";

function ClockHead(){
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const formatTime = (time) => {
    const hours = String(time.getHours()).padStart(2, "0");
    const minutes = String(time.getMinutes()).padStart(2, "0");
    const seconds = String(time.getSeconds()).padStart(2, "0");
    return `${hours} : ${minutes} . ${seconds}`;
  };

  const formatDate = (time) => {
    const year = time.getFullYear();
    const month = String(time.getMonth() + 1).padStart(2, "0");
    const date = String(time.getDate()).padStart(2, "0");
    const day = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][time.getDay()];
    return `${year}.${month}.${date} ${day}`;
  };

  const calculateHandRotation = (time) => {
    const hours = time.getHours() % 12;
    const minutes = time.getMinutes();
    const hourRotation = (hours * 30) + (minutes / 2); // 360 degrees / 12 hours = 30 degrees per hour
    const minuteRotation = (minutes * 6); // 360 degrees / 60 minutes = 6 degrees per minute

    return { hourRotation, minuteRotation };
  };

  const { hourRotation, minuteRotation } = calculateHandRotation(time);

  const renderClockMarks = () => {
    const marks = [];
    for (let i = 0; i < 60; i += 5) {
      marks.push(
        <div
          key={i}
          style={{
            ...styles.clockMark,
            transform: `rotate(${i * 6}deg) translateY(-560%)`,
          }}
        ></div>
      );
    }
    return marks;
  };

  return(
    <div style={styles.clockContainer}>
      <div style={styles.clockIcon}>
        {renderClockMarks()}
          <div
            style={{
              ...styles.hourHand,
              transform: `translate(-50%, -50%) rotate(${hourRotation}deg)`,
            }}
          ></div>
          <div
            style={{
              ...styles.minuteHand,
              transform: `translate(-50%, -50%) rotate(${minuteRotation}deg)`,
            }}
          ></div>
      </div>
      <div style={styles.textBox}>
        <div style={styles.clockDate}>{formatDate(time)}</div>
        <div style={styles.clockTime}>KST. {formatTime(time)}</div>
      </div>
    </div>
  );
}

const CLOCK_SIZE = 100;

const styles = {
  clockContainer:{
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderTop: "15px solid #706f6f",
    borderBottom: "15px solid #706f6f",
    padding:"20px 0px",
    width: "100%",
    gap:"25px",
  },  
  clockIcon: {
    fontSize: "48px",
    // marginBottom: "10px",
    position: "relative",
    width: `${CLOCK_SIZE}px`,
    height: `${CLOCK_SIZE}px`,
    border: "2px solid #444",
    borderRadius: "50%",
  },
  textBox:{
    display:"flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px"
  },
  analogClock: {
    position: "relative",
    width: "100%",
    height: "100%",
  },
  clockMark: {
    position: "absolute",
    width: `${CLOCK_SIZE * 0.0167}px`,
    height: `${CLOCK_SIZE * 0.083}px`,
    backgroundColor: "#000",
    top: "46%",
    left: "49%",
    transformOrigin: "center",
  },
  hourHand: {
    position: "absolute",
    width: `${CLOCK_SIZE * 0.033}px`,
    height: `${CLOCK_SIZE * 0.30}px`,
    backgroundColor: "#000",
    top: "35%",
    left: "50%",
    transformOrigin: "center bottom",
    transfrom: "translate(-50%, -50%)"
  },
  minuteHand: {
    position: "absolute",
    width: `${CLOCK_SIZE * 0.0167}px`,
    height: `${CLOCK_SIZE * 0.417}px`,
    backgroundColor: "#555",
    top: "29%",
    left: "50%",
    transformOrigin: "center bottom",
    transfrom: "translate(-50%, -50%)"
  },
  clockDate:{
    fontSize: "25px", fontWeight: "bold"
  },
  clockTime:{
    fontSize: "30px", fontWeight: "bold"
  }
}

export default ClockHead;