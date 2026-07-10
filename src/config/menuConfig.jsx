// import Main from "../pages/Main";
// import UserManage from "../pages/UserManage";
// import DeviceManage from "../pages/DeviceManage";
// import ReportManage from "../pages/ReportManage";
import UtilScreen from "../pages/UtillScreen";

const mainMenus = [
  {
    path: "/main",
    label: "메인",
    element: <UtilScreen />,
    lowerMenu: [
    ],
  },
  // {
  //   path: "/user",
  //   label: "사용자관리",
  //   element: <UserManage />,
  //   lowerMenu: [
  //   ],
  // },
  // {
  //   path: "/device",
  //   label: "기기관리",
  //   element: <DeviceManage />,
  //   lowerMenu: [
  //   ],
  // },
  // {
  //   path: "/report",
  //   label: "보고서",
  //   element: <ReportManage />,
  //   lowerMenu: [
  //   ],
  // },
];

export default mainMenus;