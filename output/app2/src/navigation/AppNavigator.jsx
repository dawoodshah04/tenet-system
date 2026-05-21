import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { COLORS } from '../theme/colors';
import HomeScreen      from '../screens/HomeScreen';
import AyahListScreen  from '../screens/AyahListScreen';
import AyahDetailScreen from '../screens/AyahDetailScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown:    false,
          cardStyle:      { backgroundColor: COLORS.background },
          animationEnabled: true,
        }}
      >
        <Stack.Screen name="Home"        component={HomeScreen} />
        <Stack.Screen name="AyahList"    component={AyahListScreen} />
        <Stack.Screen name="AyahDetail"  component={AyahDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
