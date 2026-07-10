// module.exports = {
//     webpack: {
//       configure: {
//         target: 'electron-renderer'
//       }
//     }
//   };
const NodePolyfillPlugin = require("node-polyfill-webpack-plugin");
// import NodePolyfillPlugin from "node-polyfill-webpack-plugin";

module.exports = {
  webpack: {
    configure: {
      target: "electron-renderer", // Electron 렌더러 환경 설정
    },
    plugins: [
      new NodePolyfillPlugin(), // Node.js 모듈 사용 지원 (fs, path 등)
    ],
  },
};