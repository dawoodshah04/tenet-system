{
  "name": "{{APP_SLUG}}",
  "version": "{{VERSION}}",
  "private": true,
  "description": "{{APP_DESCRIPTION}}",
  "scripts": {
    "android":   "react-native run-android",
    "ios":       "react-native run-ios",
    "start":     "react-native start",
    "web":       "npx webpack --config webpack.config.js --mode development",
    "web:build": "npx webpack --config webpack.config.js --mode production",
    "web:serve": "npx serve web-build",
    "lint":      "eslint . --ext .js,.jsx,.ts,.tsx"
  },
  "dependencies": {
    "react":                       "18.2.0",
    "react-native":                "0.73.6",
    "react-native-web":            "^0.19.12",
    "react-dom":                   "^18.2.0",
    "@react-navigation/native":    "^6.1.17",
    "@react-navigation/stack":     "^6.3.29",
    "react-native-screens":        "^3.31.1",
    "react-native-safe-area-context": "^4.9.0",
    "@react-native-masked-view/masked-view": "^0.3.1"
  },
  "devDependencies": {
    "@babel/core":                 "^7.24.0",
    "@babel/preset-env":           "^7.24.0",
    "@babel/preset-react":         "^7.23.3",
    "@babel/preset-typescript":    "^7.24.0",
    "@react-native/babel-preset": "^0.73.21",
    "@react-native/metro-config": "^0.73.5",
    "babel-loader":                "^9.1.3",
    "babel-plugin-module-resolver":"^5.0.0",
    "css-loader":                  "^6.10.0",
    "file-loader":                 "^6.2.0",
    "html-webpack-plugin":         "^5.6.0",
    "style-loader":                "^3.3.4",
    "url-loader":                  "^4.1.1",
    "webpack":                     "^5.91.0",
    "webpack-cli":                 "^5.1.4"
  }
}
