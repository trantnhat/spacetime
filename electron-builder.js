const pkg = require("./package.json");
require("dotenv").config();

const productName = `SpaceTimeUtility`

module.exports = {
    "appId": "co.kr.spacebit.spacetime",
    "publish": [
    {
    "provider": "generic",
    url: `http://${process.env.HTTP_SERVER}:3000/`
    }
    ],
    "productName": productName,
    "extends": null,
    "files": [
      "src_electron/**/*",
      ".env",
      "package.json",
      "build/**/*"
    ],
    "extraFiles": [
      {
        "from": ".env",
        "to": "resources/.env"
      },
      {
        "from": "public",
        "to": "public"
      },
      {
        "from": "src_electron/restart.vbs",
        "to": "resources/restart.vbs"
      }
    ],
    "extraResources": [
      "src_electron/preload.js",
      "assets/**",
      {
        from: ".env",
        to: ".env"
      }
    ],
    "directories": {
      "output": "dist"
    },
    "win": {
      "target": "nsis",
      "icon": "public/logo.ico",
      "signingHashAlgorithms": [],
      "forceCodeSigning": false,
      "sign": false,
      "requestedExecutionLevel": "requireAdministrator"
    },
    "mac": {
      "target": "dmg",
      "icon": "public/logo.ico"
    },
    "linux": {
      "target": "AppImage",
      "icon": "public/logo.ico"
    },
    "nsis": {
      "oneClick": true,
      "runAfterFinish": false,
      "deleteAppDataOnUninstall": false,
      "allowElevation": true,
      "perMachine": true,
      "include": "build/installer.nsh"
    },
    "extraMetadata": {
      buildArch: `\${arch}`
    },
    artifactName: `${productName}_b${pkg.version.replace(/\./g, "_")}_\${arch}_${process.env.HTTP_SERVER.toString().replace(/\./g, "_")}_ntp_${process.env.NTP_SERVER.toString().replace(/\./g, "_")}.\${ext}`
};