const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const appDirectory = __dirname;
const babelLoaderConfig = {
  test: /\.(js|jsx|ts|tsx)$/,
  exclude: /node_modules\/(?!(react-native|@react-native|@react-navigation|react-native-web|react-native-screens|react-native-safe-area-context|@react-native-masked-view)\/).*/,
  use: {
    loader: 'babel-loader',
    options: {
      presets: [
        ['@babel/preset-env', { targets: { browsers: ['last 2 versions'] } }],
        ['@babel/preset-react', { runtime: 'automatic' }],
        '@babel/preset-typescript',
      ],
      plugins: [
        ['module-resolver', { alias: { '^react-native$': 'react-native-web' } }],
      ],
    },
  },
};

module.exports = {
  entry: path.join(appDirectory, 'index.web.js'),
  output: {
    path:       path.resolve(appDirectory, 'web-build'),
    filename:   'bundle.js',
    publicPath: '{{BASE_URL}}/',
    clean:      true,
  },
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
    },
    extensions: [
      '.web.js', '.web.jsx', '.web.ts', '.web.tsx',
      '.js', '.jsx', '.ts', '.tsx', '.json',
    ],
  },
  module: {
    rules: [
      babelLoaderConfig,
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      {
        test: /\.(png|jpg|gif|svg|ttf|woff|woff2|eot|otf)$/,
        use:  [{ loader: 'url-loader', options: { limit: 8192 } }],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.join(appDirectory, 'index.html'),
      filename: 'index.html',
    }),
  ],
  mode: 'production',
  performance: { hints: false },
};
