
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView } from 'react-native';
import { collection, getDocs, query, orderBy, where } from "firebase/firestore";
import { db, auth } from '../firebase';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function TripsScreen({ navigation }) { // Added navigation prop
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const q = query(
            collection(db, "trips"),
            where("userId", "==", user.uid),
            where("incidentDetected", "==", true), // Only fetch incidents
            orderBy("startTime", "desc")
          );
          const querySnapshot = await getDocs(q);
          const tripsData = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          }));
          setTrips(tripsData);
        }
      } catch (err) {
        setError('Failed to fetch trips. Please try again later.');
        console.error("Error fetching trips: ", err);
      }
      setLoading(false);
    };

    fetchTrips();
  }, []);

  // Navigate to the new IncidentReport screen
  const handleTripPress = (trip) => {
    navigation.navigate('IncidentReport', { incident: trip });
  };

  const renderTrip = ({ item }) => (
    <TouchableOpacity onPress={() => handleTripPress(item)}>
      <LinearGradient
        colors={['#2c2c2e', '#1c1c1e']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tripItem}
      >
        <View style={styles.tripItemHeader}>
            <MaterialIcons name="error" size={24} color="#ff3b30" />
            <Text style={styles.tripDate}>{new Date(item.startTime.seconds * 1000).toLocaleDateString()}</Text>
            <View style={styles.incidentBadge}>
                <Text style={styles.incidentText}>View Report</Text>
            </View>
        </View>
        <View style={styles.tripDetails}>
            <Text style={styles.tripDuration}>
                Duration: {Math.round((item.endTime.seconds - item.startTime.seconds) / 60)} minutes
            </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <LinearGradient colors={['#1c1c1e', '#000000']} style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#007aff" />
        <Text style={styles.loadingText}>Loading Incidents...</Text>
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient colors={['#1c1c1e', '#000000']} style={styles.centeredContainer}>
        <MaterialIcons name="error-outline" size={80} color="#ff3b30" />
        <Text style={styles.errorText}>{error}</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#1c1c1e', '#000000']} style={styles.container}>
        <SafeAreaView>
            {trips.length === 0 ? (
                <View style={styles.centeredContainer}>
                    <MaterialIcons name="no-transfer" size={100} color="#8e8e93" />
                    <Text style={styles.noTripsText}>No Incidents Recorded</Text>
                    <Text style={styles.noTripsSubtitle}>Incidents you mark will appear here.</Text>
                </View>
            ) : (
                <FlatList
                    data={trips}
                    renderItem={renderTrip}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContainer}
                />
            )}
        </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 20,
  },
  loadingText: {
    marginTop: 20,
    color: '#8e8e93',
    fontSize: 16,
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 18,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  noTripsText: {
    color: '#8e8e93',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
  },
  noTripsSubtitle: {
      color: '#5a5a5e',
      fontSize: 16,
      marginTop: 10,
  },
  tripItem: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tripItemHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
  },
  tripDate: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 15
  },
  incidentBadge: {
      backgroundColor: '#007aff',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 15,
  },
  incidentText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tripDetails: {
      marginTop: 15,
  },
  tripDuration: {
    color: '#8e8e93',
    fontSize: 14,
  },
});
