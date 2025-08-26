import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Animated, Image, View } from 'react-native';
import MainApp from './MainApp'; // Importa o novo arquivo

const LOGO_SOURCE = require('./assets/logo.png');

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => setAppReady(true), 1500);
    });
  }, [fadeAnim]);

  if (!appReady) {
    return (
      <View style={styles.splashContainer}>
        <Animated.View style={{ opacity: fadeAnim }}>
          <Image source={LOGO_SOURCE} style={styles.splashLogo} resizeMode="contain" />
        </Animated.View>
      </View>
    );
  }

  return <MainApp />;
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#1E1A33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogo: {
    width: 500,
    height: 500,
  },
});