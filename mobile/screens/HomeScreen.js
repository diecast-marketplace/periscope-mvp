
import React, { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, AppState, ActivityIndicator, SafeAreaView, Animated } from 'react-native';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { startRollingLoop, stopRollingLoop, markIncident, loadCurrentTripStatus } from '../TripService';
import { startBackgroundLocationUpdates, stopBackgroundLocationUpdates } from '../tasks/locationTask';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen({ navigation }) {
  // Permissions and State
  const [permissions, setPermissions] = useState({ camera: null, location: null, backgroundLocation: null });
  const [isLooping, setIsLooping] = useState(false);
  const cameraRef = useRef(null);
  const appState = useRef(AppState.currentState);
  const user = auth.currentUser;

  // New state for location data with timestamps
  const routeCoordinates = useRef([]);

  // Animation for the start button
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  // --- Permissions and Setup ---
  const requestPermissions = useCallback(async () => {
    try {
      const { status: camera } = await Camera.requestCameraPermissionsAsync();
      const { status: location } = await Location.requestForegroundPermissionsAsync();
      const { status: backgroundLocation } = await Location.requestBackgroundPermissionsAsync();
      setPermissions({ camera: camera === 'granted', location: location === 'granted', backgroundLocation: backgroundLocation === 'granted' });
    } catch (error) {
      console.error("Error requesting permissions: ", error);
    }
  }, []);

  useEffect(() => {
    requestPermissions();
    const subscription = AppState.addEventListener("change", nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === "active") {
        requestPermissions();
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  }, [requestPermissions]);

  // --- Location Tracking ---
  useEffect(() => {
      if (isLooping) {
          (async () => {
              await startBackgroundLocationUpdates();
              Location.watchPositionAsync({
                  accuracy: Location.Accuracy.High,
                  timeInterval: 1000,
                  distanceInterval: 1,
              }, (location) => {
                  routeCoordinates.current.push({
                      coords: { latitude: location.coords.latitude, longitude: location.coords.longitude },
                      timestamp: location.timestamp,
                  });
              });
          })();
      } else {
          stopBackgroundLocationUpdates();
      }
  }, [isLooping]);

  // --- Auto-resume Logic ---
  useEffect(() => {
    const checkAndResume = async () => {
      if (user) {
        const status = await loadCurrentTripStatus();
        if (status?.isRecording && status.userId === user.uid) {
          console.log("Resuming a previous recording session.");
          handleStartLoop();
        }
      }
    };
    checkAndResume();
  }, [user, handleStartLoop]);

  // --- Header and Navigation ---
  useLayoutEffect(() => {
    const handleLogout = async () => {
        try {
          if(isLooping) await handleStopLoop();
          await signOut(auth);
        } catch (error) {
          console.error("Error logging out: ", error);
        }
    };

    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={() => navigation.navigate('Trips')} style={styles.headerButton}>
            <MaterialIcons name="history" size={28} color="white" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.headerButton}>
            <MaterialIcons name="settings" size={28} color="white" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
            <MaterialIcons name="logout" size={28} color="#ff3b30" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, isLooping, handleStopLoop]);

  // --- Handlers ---
  const handleStartLoop = useCallback(async () => {
    if (!user || !cameraRef.current) return;
    setIsLooping(true);
    routeCoordinates.current = []; // Reset route
    const getRoute = () => routeCoordinates.current;
    startRollingLoop(cameraRef, user.uid, getRoute);
  }, [user]);

  const handleStopLoop = useCallback(async () => {
    setIsLooping(false);
    await stopRollingLoop(cameraRef);
  }, []);

  const handleMarkIncident = () => {
    markIncident((progress) => console.log(`Incident Upload: ${progress.toFixed(2)}%`));
  };

  // --- Render Logic ---
  const renderContent = () => {
    if (permissions.camera === null || permissions.location === null) {
      return (
        <LinearGradient colors={['#1c1c1e', '#000000']} style={styles.centered}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.permissionText}>Requesting permissions...</Text>
        </LinearGradient>
      );
    }
    if (!permissions.camera || !permissions.location || !permissions.backgroundLocation) {
        return (
            <LinearGradient colors={['#1c1c1e', '#000000']} style={styles.centered}>
              <MaterialIcons name="error-outline" size={80} color="#ff3b30" />
              <Text style={styles.permissionTitle}>Permissions Required</Text>
              <Text style={styles.permissionText}>Camera, and foreground/background location access are required.</Text>
              <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
                <Text style={styles.permissionButtonText}>Grant Permissions</Text>
              </TouchableOpacity>
            </LinearGradient>
        );
    }

    return (
        <Camera style={styles.camera} ref={cameraRef} type={Camera.Constants.Type.back}>
            <View style={styles.controlsContainer}>
            {!isLooping ? (
                <TouchableOpacity onPress={handleStartLoop} activeOpacity={0.8}>
                    <Animated.View style={[styles.startButton, { transform: [{ scale: pulseAnim }] }]}>
                        <View style={styles.startButtonInner} />
                    </Animated.View>
                </TouchableOpacity>
            ) : (
                <View style={styles.recordingControls}>
                    <TouchableOpacity style={styles.stopButton} onPress={handleStopLoop}>
                        <View style={styles.stopButtonSquare} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.incidentButton} onPress={handleMarkIncident}>
                        <MaterialCommunityIcons name="shield-alert" size={50} color="white" />
                    </TouchableOpacity>
                </View>
            )}
            </View>
        </Camera>
    );
  }

  return <SafeAreaView style={styles.container}>{renderContent()}</SafeAreaView>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  permissionTitle: { fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginTop: 20, marginBottom: 10 },
  permissionText: { color: '#8e8e93', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  permissionButton: { backgroundColor: '#007aff', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 12 },
  permissionButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  camera: { flex: 1 },
  headerButtons: { flexDirection: 'row' },
  headerButton: { padding: 10, marginRight: 10 },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 180, // Increased height for larger buttons
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 255, 127, 0.3)', // Softer outer green
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00FF7F',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },
  startButtonInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#00FF7F', // Bright green
  },
  recordingControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '75%',
  },
  stopButton: {
    width: 90,
    height: 90,
    backgroundColor: '#444', // Darker gray for a more solid look
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  stopButtonSquare: {
    width: 40,
    height: 40,
    backgroundColor: '#999', // Lighter gray square
    borderRadius: 4,
  },
  incidentButton: {
    width: 100, 
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D90429', // High-contrast red
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#D90429',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1.0,
    shadowRadius: 25,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
});
