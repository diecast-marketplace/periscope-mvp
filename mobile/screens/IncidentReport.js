import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

const IncidentReport = ({ route, navigation }) => {
  // Mock data - In the final version, this will be passed via route.params from Firestore
  const reportData = route?.params?.incident || {
    id: "PERI-99234-LA",
    timestamp: "March 3, 2026 - 11:45 PM",
    location: "Wilshire Blvd & S Figueroa St, Los Angeles",
    speedAtImpact: "34 mph",
    gForce: "1.2G",
    status: "Protected & Uploaded",
    videoDuration: "0:30s"
  };

  const handleExport = async () => {
    try {
      await Share.share({
        message: `Periscope Incident Report ${reportData.id}
Location: ${reportData.location}
Time: ${reportData.timestamp}`,
      });
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Incident Report</Text>
            <Text style={styles.subtitle}>ID: {reportData.id}</Text>
          </View>
        </View>

        {/* Video Player Placeholder */}
        <View style={styles.videoContainer}>
          <LinearGradient 
            colors={['rgba(233, 69, 96, 0.1)', 'rgba(15, 52, 96, 0.8)']} 
            style={styles.videoPlaceholder}
          >
            <MaterialIcons name="play-circle-filled" size={80} color="#e94560" />
            <Text style={styles.videoLabel}>Play Incident Footage ({reportData.videoDuration})</Text>
          </LinearGradient>
        </View>

        {/* Telemetry Data Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialIcons name="speed" size={24} color="#e94560" />
            <Text style={styles.statLabel}>Impact Speed</Text>
            <Text style={styles.statValue}>{reportData.speedAtImpact}</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="shutter-speed" size={24} color="#e94560" />
            <Text style={styles.statLabel}>G-Force Max</Text>
            <Text style={styles.statValue}>{reportData.gForce}</Text>
          </View>
        </View>

        {/* Map & Location Detail */}
        <View style={styles.mapCard}>
          <View style={styles.mapHeader}>
            <MaterialIcons name="location-on" size={20} color="#e94560" />
            <Text style={styles.mapTitle}>Location Data</Text>
          </View>
          <Text style={styles.locationText}>{reportData.location}</Text>
          <Text style={styles.timestampText}>{reportData.timestamp}</Text>
          
          {/* Map Placeholder - Will be replaced by React-Native-Maps */}
          <View style={styles.mapViewPlaceholder}>
            <MaterialIcons name="map" size={40} color="#4e4e4e" />
            <Text style={styles.placeholderText}>GPS Breadcrumb View</Text>
          </View>
        </View>

        {/* Status Indicator */}
        <View style={styles.statusBadge}>
          <MaterialIcons name="cloud-done" size={18} color="#4cd137" />
          <Text style={styles.statusText}>Cloud Verified: {reportData.status}</Text>
        </View>

        {/* Export Action */}
        <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
          <MaterialIcons name="ios-share" size={20} color="#fff" />
          <Text style={styles.exportButtonText}>Export Certified Report</Text>
        </TouchableOpacity>

      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 30 },
  headerTextContainer: { marginLeft: 15 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  subtitle: { color: '#95a5a6', fontSize: 13, letterSpacing: 1 },
  videoContainer: { width: '100%', height: 220, borderRadius: 15, overflow: 'hidden', marginBottom: 20 },
  videoPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e9456033' },
  videoLabel: { color: '#fff', marginTop: 12, fontSize: 14, fontWeight: '500' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: { backgroundColor: '#16213e', width: '48%', padding: 18, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: '#ffffff10' },
  statLabel: { fontSize: 11, color: '#95a5a6', textTransform: 'uppercase', marginBottom: 5 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  mapCard: { backgroundColor: '#16213e', padding: 20, borderRadius: 15, marginBottom: 20, borderWidth: 1, borderColor: '#ffffff10' },
  mapHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  mapTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  locationText: { color: '#fff', fontSize: 14, marginBottom: 4 },
  timestampText: { color: '#95a5a6', fontSize: 12, marginBottom: 15 },
  mapViewPlaceholder: { height: 120, backgroundColor: '#1a1a2e', borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#4e4e4e' },
  placeholderText: { color: '#4e4e4e', fontSize: 12, marginTop: 5 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', backgroundColor: '#1B2E1D', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, marginBottom: 30 },
  statusText: { color: '#4cd137', fontSize: 12, marginLeft: 8, fontWeight: '600' },
  exportButton: { backgroundColor: '#e94560', height: 60, borderRadius: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  exportButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 10 }
});

export default IncidentReport;
