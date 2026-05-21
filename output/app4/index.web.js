import { AppRegistry } from 'react-native';
import App from './src/App';

AppRegistry.registerComponent('App', () => App);

const rootTag = document.getElementById('root') || document.getElementById('app');
AppRegistry.runApplication('App', { rootTag });
