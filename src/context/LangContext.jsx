import React, { createContext, useContext, useState, useEffect } from 'react';
import translations from '../translate';

let _lang = 'en';
let _t = (key) => key;

export const getLang = () => _lang;
export const tGlobal = (key) => _t(key);

const LangContext = createContext();

export const LangProvider = ({ children }) => {
  const defaultLang = 'en';
  const [lang, setLang] = useState(defaultLang);

  const t = (key) => {
    const entry = translations[key];
    return entry ? entry[lang] || entry[defaultLang] || key : key;
  };

  useEffect(() => {
    _lang = lang;
    _t = t;
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => useContext(LangContext);