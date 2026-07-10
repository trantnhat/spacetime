import React from "react";
import AppRoutes from "./routes/AppRoutes";
import { LangProvider } from './context/LangContext';
import {AppProvider} from "./context/AppContext";
import "./styles/Global.css"

function App() {
  return (
    <LangProvider>
      <AppProvider>
        <div className="App" style={styles.app}>
          <AppRoutes />
        </div>
      </AppProvider>
    </LangProvider>
  );
}

const styles = {
  app:{
    display:"flex",    
    justifyContent:"center"
  }
}

export default App;