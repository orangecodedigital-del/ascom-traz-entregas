import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { 
  LogOut, 
  MapPin, 
  Clock, 
  DollarSign, 
  History,
  MessageCircle,
  User,
  ToggleLeft,
  ToggleRight 
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function DriverPanel() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [isAvailable, setIsAvailable] = useState(true);
  const [availableRides, setAvailableRides] = useState<any[]>([]);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [balance, setBalance] = useState(0);
  const [supportWhatsApp, setSupportWhatsApp] = useState('');

  useEffect(() => {
    if (user?.user_type !== 'driver') {
      router.replace('/');
      return;
    }
    
    loadDriverData();
  }, [user]);

  const loadDriverData = async () => {
    try {
      // Load available rides
      const { data: ridesData } = await supabase
        .from('rides')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      
      setAvailableRides(ridesData || []);

      // Load current ride
      const { data: currentRideData } = await supabase
        .from('rides')
        .select('*')
        .eq('driver_id', user?.id)
        .in('status', ['accepted', 'in_progress'])
        .single();
      
      setCurrentRide(currentRideData);

      // Load balance
      setBalance(user?.balance || 0);

      // Load support WhatsApp
      const { data: settingData } = await supabase
        .from('app_settings')
        .select('setting_value')
        .eq('setting_key', 'support_whatsapp')
        .single();
      
      setSupportWhatsApp(settingData?.setting_value || '');
    } catch (error) {
      console.error('Error loading driver data:', error);
    }
  };

  const toggleAvailability = async () => {
    try {
      const newStatus = !isAvailable;
      
      const { error } = await supabase
        .from('driver_details')
        .update({ is_available: newStatus })
        .eq('user_id', user?.id);
      
      if (error) throw error;
      
      setIsAvailable(newStatus);
    } catch (error) {
      console.error('Error updating availability:', error);
      Alert.alert('Erro', 'Erro ao atualizar disponibilidade.');
    }
  };

  const acceptRide = async (rideId: string) => {
    try {
      const { error } = await supabase
        .from('rides')
        .update({ 
          driver_id: user?.id,
          status: 'accepted' 
        })
        .eq('id', rideId);
      
      if (error) throw error;
      
      Alert.alert('Sucesso', 'Corrida aceita!');
      loadDriverData();
    } catch (error) {
      console.error('Error accepting ride:', error);
      Alert.alert('Erro', 'Erro ao aceitar corrida.');
    }
  };

  const openWhatsAppSupport = () => {
    if (supportWhatsApp) {
      const url = `whatsapp://send?phone=${supportWhatsApp}&text=Olá, preciso de suporte.`;
      Linking.openURL(url).catch(() => {
        Alert.alert('Erro', 'WhatsApp não encontrado no dispositivo.');
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const renderHome = () => (
    <View style={styles.homeContent}>
      {user?.status === 'pending' && (
        <View style={styles.pendingBanner}>
          <Text style={styles.pendingText}>
            Seu cadastro está em análise. Você poderá receber corridas após aprovação.
          </Text>
          <TouchableOpacity style={styles.supportButton} onPress={openWhatsAppSupport}>
            <MessageCircle size={16} color="#FFFFFF" />
            <Text style={styles.supportButtonText}>Contatar Suporte</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>
            {isAvailable ? 'Disponível' : 'Indisponível'}
          </Text>
          <TouchableOpacity onPress={toggleAvailability}>
            {isAvailable ? (
              <ToggleRight size={32} color="#4A90E2" />
            ) : (
              <ToggleLeft size={32} color="#999" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.balanceCard}>
        <DollarSign size={24} color="#FF9500" />
        <Text style={styles.balanceAmount}>R$ {balance.toFixed(2)}</Text>
        <Text style={styles.balanceLabel}>Saldo Disponível</Text>
      </View>

      {currentRide ? (
        <View style={styles.currentRideCard}>
          <Text style={styles.currentRideTitle}>Corrida Atual</Text>
          <Text style={styles.rideAddress}>
            {currentRide.pickup_address} → {currentRide.delivery_address}
          </Text>
          <Text style={styles.ridePrice}>R$ {currentRide.total_price.toFixed(2)}</Text>
        </View>
      ) : (
        <View style={styles.ridesSection}>
          <Text style={styles.sectionTitle}>Corridas Disponíveis</Text>
          
          {user?.status !== 'approved' ? (
            <Text style={styles.emptyText}>
              Aguarde aprovação para receber corridas.
            </Text>
          ) : availableRides.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhuma corrida disponível no momento.
            </Text>
          ) : (
            availableRides.map((ride) => (
              <View key={ride.id} style={styles.rideCard}>
                <View style={styles.rideInfo}>
                  <Text style={styles.rideRoute}>
                    {ride.pickup_address} → {ride.delivery_address}
                  </Text>
                  <Text style={styles.ridePrice}>R$ {ride.total_price.toFixed(2)}</Text>
                  <Text style={styles.rideDistance}>
                    {ride.distance_km ? `${ride.distance_km.toFixed(1)} km` : 'Calculando...'}
                  </Text>
                </View>
                
                <View style={styles.rideActions}>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => acceptRide(ride.id)}
                  >
                    <Text style={styles.acceptButtonText}>Aceitar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Painel do Entregador</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
          <LogOut size={20} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'home' && styles.activeTab]}
          onPress={() => setActiveTab('home')}
        >
          <MapPin size={20} color={activeTab === 'home' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'home' && styles.activeTabText]}>
            Início
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.activeTab]}
          onPress={() => setActiveTab('history')}
        >
          <History size={20} color={activeTab === 'history' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            Histórico
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'profile' && styles.activeTab]}
          onPress={() => setActiveTab('profile')}
        >
          <User size={20} color={activeTab === 'profile' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'profile' && styles.activeTabText]}>
            Perfil
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'home' && renderHome()}
        {activeTab === 'history' && (
          <View style={styles.tabContent}>
            <Text style={styles.emptyText}>Histórico de corridas em breve.</Text>
          </View>
        )}
        {activeTab === 'profile' && (
          <View style={styles.tabContent}>
            <Text style={styles.emptyText}>Configurações de perfil em breve.</Text>
          </View>
        )}
      </ScrollView>

      {/* Support FAB */}
      <TouchableOpacity style={styles.supportFab} onPress={openWhatsAppSupport}>
        <MessageCircle size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#A7D8FF',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#333',
  },
  logoutButton: {
    padding: 8,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#4A90E2',
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#666',
  },
  activeTabText: {
    color: '#4A90E2',
  },
  content: {
    flex: 1,
  },
  homeContent: {
    padding: 16,
  },
  tabContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  pendingBanner: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF9500',
    marginBottom: 20,
  },
  pendingText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9500',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    gap: 8,
  },
  supportButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  statusCard: {
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusText: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#4A90E2',
  },
  balanceCard: {
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  balanceAmount: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
    color: '#333',
    marginVertical: 8,
  },
  balanceLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
  currentRideCard: {
    backgroundColor: '#4A90E2',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  currentRideTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  rideAddress: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  ridePrice: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  ridesSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#4A90E2',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textAlign: 'center',
    marginTop: 32,
  },
  rideCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  rideInfo: {
    marginBottom: 12,
  },
  rideRoute: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 4,
  },
  rideDistance: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
  rideActions: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  supportFab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#FF9500',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
});