import React from "react";
import { Link } from "react-router-dom";
import mainMenus from "../config/menuConfig";
import assets from "../assets/imgs";

function Logo({style}){
  const firstMenu = mainMenus[0];

  return (
    <Link to={firstMenu.path} style={{...styles.logo, ...style}}>
      <img src={assets.images.logo} alt="logo"/>
    </Link> 
  );
}

const styles = {
  logo :{
    width: "280px",
  },
}

export default Logo;