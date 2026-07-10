// import ComputerList from "../pages/ComputerList";
// import ClockList from "../pages/ClockList";
// import TimeList from "../pages/TimeList";

// import PasswordReset from "../pages/PasswordReset";
// import Join from "../pages/Join";
import UtilScreen from "../pages/UtillScreen";

const protectedPages = [
  { path: '/utilScreen', element: <UtilScreen />},
];

const publicPages = [
  // { path: "/passwordReset", element: <PasswordReset />,},
  // { path: "/join", element: <Join />,},
];

const pageConfig = { protectedPages, publicPages };


export default pageConfig;