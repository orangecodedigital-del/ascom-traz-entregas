import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { 
  LogOut, 
  MapPin, 
  Plus, 
  Clock, 
  DollarSign, 
  History,
  MessageCircle,
  User,
  Navigation,
  Check 
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

type VehicleType = 'foot' | 'bicycle' | 'motorcycle' | 'car';
type PaymentMethod = 'card' | 'pix' | 'cash';

export default function ClientPanel() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [showRequestRide, setShowRequestRide] = useState(false);
  const [rideHistory, setRideHistory] = useState<any[]>([]);
  const [supportWhatsApp, setSupportWhatsApp] = useState('');
  const [pricing, setPricing] = useState<any>({});
  
  const [rideForm, setRideForm] = useState({
    pickup_address: '',
    delivery_address: '',
    vehicle_types: [] as VehicleType[],
    payment_method: 'card' as PaymentMethod,
  });

  const vehicleOptions = [
    { value: 'foot', label: 'A pé', icon: '🚶' },
    { value: 'bicycle', label: 'Bicicleta', icon: '🚲' },
    { value: 'motorcycle', label: 'Moto', icon: '🏍️' },
    { value: 'car', label: 'Carro', icon: '🚗' },
  ];

  const paymentOptions = [
    { value: 'card', label: 'Cartão de Crédito' },
    { value: 'pix', label: 'PIX' },
    { value: 'cash', label: 'Dinheiro' },
  ];

  useEffect(() => {
    if (user?.user_type !== 'client') {
      router.replace('/');
      return;
    }
    
    loadClientData();
  }, [user]);

  const loadClientData = async () => {
    try {
      // Load ride history
      const { data: historyData } = await supabase
        .from('rides')
        .select('*')
        .eq('client_id', user?.id)
        .order('created_at', { ascending: false });
      
      setRideHistory(historyData || []);

      // Load support WhatsApp
      const { data: settingsData } = await supabase
        .from('app_settings')
        .select('*');
      
      const settingsObj = settingsData?.reduce((acc, setting) => {
        acc[setting.setting_key] = setting.setting_value;
        return acc;
      }, {} as any) || {};
      
      setSupportWhatsApp(settingsObj.support_whatsapp || '');
      setPricing(settingsObj);
    } catch (error) {
      console.error('Error loading client data:', error);
    }
  };

  const toggleVehicleType = (vehicleType: VehicleType) => {
    setRideForm(prev => ({
      ...prev,
      vehicle_types: prev.vehicle_types.includes(vehicleType)
        ? prev.vehicle_types.filter(type => type !== vehicleType)
        : [...prev.vehicle_types, vehicleType]
    }));
  };

  const calculatePrice = (vehicleType: VehicleType) => {
    const distance = 5; // Placeholder - would be calculated with GPS
    const pricePerKm = parseFloat(pricing[`price_per_km_${vehicleType}`] || '0');
    return distance * pricePerKm;
  };

  const submitRideRequest = async () => {
    if (!rideForm.pickup_address || !rideForm.delivery_address || rideForm.vehicle_types.length === 0) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const totalPrice = Math.max(...rideForm.vehicle_types.map(calculatePrice));
      
      const { data, error } = await supabase
        .from('rides')
        .insert({
          client_id: user?.id,
          pickup_address: rideForm.pickup_address,
          delivery_address: rideForm.delivery_address,
          vehicle_types: rideForm.vehicle_types,
          payment_method: rideForm.payment_method,
          total_price: totalPrice,
          distance_km: 5, // Placeholder
          estimated_time: 20, // Placeholder
        })
        .select()
        .single();

      if (error) throw error;

      Alert.alert('Sucesso', 'Corrida solicitada! Aguarde um entregador aceitar.');
      setShowRequestRide(false);
      setRideForm({
        pickup_address: '',
        delivery_address: '',
        vehicle_types: [],
        payment_method: 'card',
      });
      loadClientData();
    } catch (error) {
      console.error('Error creating ride:', error);
      Alert.alert('Erro', 'Erro ao solicitar corrida.');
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
      <Text style={styles.welcomeText}>Olá, {user?.full_name?.split(' ')[0]}!</Text>
      
      <TouchableOpacity 
        style={styles.requestRideButton}
        onPress={() => setShowRequestRide(true)}
      >
        <Plus size={24} color="#FFFFFF" />
        <Text style={styles.requestRideText}>Solicitar Corrida</Text>
      </TouchableOpacity>

      <View style={styles.recentRidesSection}>
        <Text style={styles.sectionTitle}>Últimas Corridas</Text>
        
        {rideHistory.slice(0, 3).length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma corrida realizada ainda.</Text>
        ) : (
          rideHistory.slice(0, 3).map((ride) => (
            <View key={ride.id} style={styles.rideHistoryCard}>
              <View style={styles.rideHistoryInfo}>
                <Text style={styles.rideHistoryRoute}>
                  {ride.pickup_address} → {ride.delivery_address}
                </Text>
                <Text style={styles.rideHistoryPrice}>R$ {ride.total_price.toFixed(2)}</Text>
                <Text style={styles.rideHistoryStatus}>{ride.status}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Request Ride Modal */}
      {showRequestRide && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Solicitar Corrida</Text>
              <TouchableOpacity onPress={() => setShowRequestRide(false)}>
                <Text style={styles.closeModal}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Endereço de retirada *</Text>
                <TextInput
                  style={styles.input}
                  value={rideForm.pickup_address}
                  onChangeText={(text) => setRideForm(prev => ({ ...prev, pickup_address: text }))}
                  placeholder="De onde?"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Endereço de entrega *</Text>
                <TextInput
                  style={styles.input}
                  value={rideForm.delivery_address}
                  onChangeText={(text) => setRideForm(prev => ({ ...prev, delivery_address: text }))}
                  placeholder="Para onde?"
                  placeholderTextColor="#999"
                />
              </View>

              <Text style={styles.label}>Meios de transporte *</Text>
              <View style={styles.vehicleGrid}>
                {vehicleOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.vehicleOption,
                      rideForm.vehicle_types.includes(option.value as VehicleType) && styles.vehicleOptionSelected
                    ]}
                    onPress={() => toggleVehicleType(option.value as VehicleType)}
                  >
                    <Text style={styles.vehicleIcon}>{option.icon}</Text>
                    <Text style={[
                      styles.vehicleLabel,
                      rideForm.vehicle_types.includes(option.value as VehicleType) && styles.vehicleLabelSelected
                    ]}>
                      {option.label}
                    </Text>
                    <Text style={styles.vehiclePrice}>
                      R$ {calculatePrice(option.value as VehicleType).toFixed(2)}
                    </Text>
                    {rideForm.vehicle_types.includes(option.value as VehicleType) && (
                      <Check size={16} color="#FFFFFF" style={styles.vehicleCheck} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Forma de pagamento</Text>
              <View style={styles.paymentOptions}>
                {paymentOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.paymentOption,
                      rideForm.payment_method === option.value && styles.paymentOptionSelected
                    ]}
                    onPress={() => setRideForm(prev => ({ ...prev, payment_method: option.value as PaymentMethod }))}
                  >
                    <Text style={[
                      styles.paymentLabel,
                      rideForm.payment_method === option.value && styles.paymentLabelSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.submitRideButton}
                onPress={submitRideRequest}
              >
                <Text style={styles.submitRideButtonText}>Confirmar Corrida</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Painel do Cliente</Text>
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
            <Text style={styles.sectionTitle}>Histórico de Corridas</Text>
            {rideHistory.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma corrida realizada ainda.</Text>
            ) : (
              rideHistory.map((ride) => (
                <View key={ride.id} style={styles.rideHistoryCard}>
                  <View style={styles.rideHistoryInfo}>
                    <Text style={styles.rideHistoryRoute}>
                      {ride.pickup_address} → {ride.delivery_address}
                    </Text>
                    <Text style={styles.rideHistoryPrice}>R$ {ride.total_price.toFixed(2)}</Text>
                    <Text style={styles.rideHistoryStatus}>{ride.status}</Text>
                    <Text style={styles.rideHistoryDate}>
                      {new Date(ride.created_at).toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
        {activeTab === 'profile' && (
          <View style={styles.tabContent}>
            <Text style={styles.emptyText}>Configurações de perfil em breve.</Text>
          </View>
        )}
      </ScrollView>

      {/* Support FAB */}
      <TouchableOpacity style={styles.supportFab} onPress={() => {
        if (supportWhatsApp) {
          const url = `whatsapp://send?phone=${supportWhatsApp}&text=Olá, preciso de suporte.`;
          Linking.openURL(url).catch(() => {
            Alert.alert('Erro', 'WhatsApp não encontrado no dispositivo.');
          });
        }
      }}>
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
  },
  welcomeText: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#333',
    marginBottom: 24,
  },
  requestRideButton: {
    backgroundColor: '#4A90E2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 8,
  },
  requestRideText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  recentRidesSection: {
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
  rideHistoryCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  rideHistoryInfo: {
    gap: 4,
  },
  rideHistoryRoute: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
  },
  rideHistoryPrice: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#4A90E2',
  },
  rideHistoryStatus: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textTransform: 'capitalize',
  },
  rideHistoryDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#999',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#333',
  },
  closeModal: {
    fontSize: 24,
    color: '#666',
  },
  modalForm: {
    maxHeight: 400,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#333',
  },
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  vehicleOption: {
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    minWidth: '45%',
    position: 'relative',
  },
  vehicleOptionSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  vehicleIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  vehicleLabel: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 2,
  },
  vehicleLabelSelected: {
    color: '#FFFFFF',
  },
  vehiclePrice: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: '#4A90E2',
  },
  vehicleCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  paymentOptions: {
    gap: 8,
    marginBottom: 20,
  },
  paymentOption: {
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  paymentOptionSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  paymentLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    textAlign: 'center',
  },
  paymentLabelSelected: {
    color: '#FFFFFF',
  },
  submitRideButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  submitRideButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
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