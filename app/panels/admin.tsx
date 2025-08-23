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
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LogOut, Settings, Users, UserCheck, DollarSign, ChartBar as BarChart3, Upload, MessageCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function AdminPanel() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settings, setSettings] = useState<any>({});
  const [pendingDrivers, setPendingDrivers] = useState<any[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.user_type !== 'admin') {
      router.replace('/');
      return;
    }
    
    loadInitialData();
  }, [user]);

  const loadInitialData = async () => {
    try {
      // Load settings
      const { data: settingsData } = await supabase
        .from('app_settings')
        .select('*');
      
      const settingsObj = settingsData?.reduce((acc, setting) => {
        acc[setting.setting_key] = setting.setting_value;
        return acc;
      }, {} as any) || {};
      
      setSettings(settingsObj);

      // Load pending drivers
      const { data: driversData } = await supabase
        .from('users')
        .select(`
          *,
          driver_details (*)
        `)
        .eq('user_type', 'driver')
        .eq('status', 'pending');
      
      setPendingDrivers(driversData || []);

      // Load total platform balance
      const { data: adminData } = await supabase
        .from('users')
        .select('balance')
        .eq('user_type', 'admin')
        .single();
      
      setTotalBalance(adminData?.balance || 0);
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const updateSetting = async (key: string, value: string) => {
    try {
      const { error } = await supabase
        .from('app_settings')
        .upsert({ setting_key: key, setting_value: value, updated_at: new Date().toISOString() });
      
      if (error) throw error;
      
      setSettings(prev => ({ ...prev, [key]: value }));
      Alert.alert('Sucesso', 'Configuração atualizada!');
    } catch (error) {
      console.error('Error updating setting:', error);
      Alert.alert('Erro', 'Erro ao atualizar configuração.');
    }
  };

  const approveDriver = async (driverId: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: 'approved' })
        .eq('id', driverId);
      
      if (error) throw error;
      
      Alert.alert('Sucesso', 'Entregador aprovado!');
      loadInitialData();
    } catch (error) {
      console.error('Error approving driver:', error);
      Alert.alert('Erro', 'Erro ao aprovar entregador.');
    }
  };

  const rejectDriver = async (driverId: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: 'rejected' })
        .eq('id', driverId);
      
      if (error) throw error;
      
      Alert.alert('Sucesso', 'Entregador rejeitado.');
      loadInitialData();
    } catch (error) {
      console.error('Error rejecting driver:', error);
      Alert.alert('Erro', 'Erro ao rejeitar entregador.');
    }
  };

  const uploadHeroImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLoading(true);
        
        const response = await fetch(result.assets[0].uri);
        const blob = await response.blob();
        const arrayBuffer = await new Response(blob).arrayBuffer();
        
        const fileName = `hero-${Date.now()}.jpg`;
        const { data, error } = await supabase.storage
          .from('user-uploads')
          .upload(fileName, arrayBuffer, {
            contentType: 'image/jpeg',
          });

        if (error) throw error;
        
        const { data: publicUrlData } = supabase.storage
          .from('user-uploads')
          .getPublicUrl(data.path);

        await updateSetting('hero_image_url', publicUrlData.publicUrl);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Erro', 'Erro ao fazer upload da imagem.');
    } finally {
      setLoading(false);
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

  const renderDashboard = () => (
    <View style={styles.dashboard}>
      <Text style={styles.welcomeText}>Bem-vindo, {user?.full_name}</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <UserCheck size={24} color="#4A90E2" />
          <Text style={styles.statNumber}>{pendingDrivers.length}</Text>
          <Text style={styles.statLabel}>Entregadores Pendentes</Text>
        </View>
        
        <View style={styles.statCard}>
          <DollarSign size={24} color="#FF9500" />
          <Text style={styles.statNumber}>R$ {totalBalance.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Saldo da Plataforma</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.imageUploadCard} onPress={uploadHeroImage}>
        <Upload size={24} color="#4A90E2" />
        <Text style={styles.imageUploadText}>Alterar Imagem da Tela Inicial</Text>
        {settings.hero_image_url && (
          <Image
            source={{ uri: settings.hero_image_url }}
            style={styles.currentImage}
            resizeMode="cover"
          />
        )}
      </TouchableOpacity>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.settingsContent}>
      <Text style={styles.sectionTitle}>Configuração de Tarifas</Text>
      
      {[
        { key: 'price_per_km_foot', label: 'Preço por km (A pé)' },
        { key: 'price_per_km_bicycle', label: 'Preço por km (Bicicleta)' },
        { key: 'price_per_km_motorcycle', label: 'Preço por km (Moto)' },
        { key: 'price_per_km_car', label: 'Preço por km (Carro)' },
        { key: 'commission_rate', label: 'Taxa de Comissão (%)' },
      ].map((setting) => (
        <View key={setting.key} style={styles.settingItem}>
          <Text style={styles.settingLabel}>{setting.label}</Text>
          <TextInput
            style={styles.settingInput}
            value={settings[setting.key] || ''}
            onChangeText={(text) => setSettings(prev => ({ ...prev, [setting.key]: text }))}
            placeholder="0.00"
            keyboardType="numeric"
            onBlur={() => updateSetting(setting.key, settings[setting.key])}
          />
        </View>
      ))}

      <Text style={styles.sectionTitle}>WhatsApp de Suporte</Text>
      <View style={styles.settingItem}>
        <Text style={styles.settingLabel}>Número do WhatsApp</Text>
        <TextInput
          style={styles.settingInput}
          value={settings.support_whatsapp || ''}
          onChangeText={(text) => setSettings(prev => ({ ...prev, support_whatsapp: text }))}
          placeholder="+5527999999999"
          keyboardType="phone-pad"
          onBlur={() => updateSetting('support_whatsapp', settings.support_whatsapp)}
        />
      </View>
    </View>
  );

  const renderDrivers = () => (
    <View style={styles.driversContent}>
      <Text style={styles.sectionTitle}>Entregadores Pendentes de Aprovação</Text>
      
      {pendingDrivers.length === 0 ? (
        <Text style={styles.emptyText}>Nenhum entregador pendente de aprovação.</Text>
      ) : (
        pendingDrivers.map((driver) => (
          <View key={driver.id} style={styles.driverCard}>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{driver.full_name}</Text>
              <Text style={styles.driverDetails}>
                {driver.driver_details?.[0]?.vehicle_type || 'N/A'} • {driver.phone}
              </Text>
              <Text style={styles.driverEmail}>{driver.email}</Text>
            </View>
            
            <View style={styles.driverActions}>
              <TouchableOpacity
                style={styles.approveButton}
                onPress={() => approveDriver(driver.id)}
              >
                <Text style={styles.approveButtonText}>Aprovar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={() => rejectDriver(driver.id)}
              >
                <Text style={styles.rejectButtonText}>Rejeitar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Painel Administrativo</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
          <LogOut size={20} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
          onPress={() => setActiveTab('dashboard')}
        >
          <BarChart3 size={20} color={activeTab === 'dashboard' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>
            Dashboard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'drivers' && styles.activeTab]}
          onPress={() => setActiveTab('drivers')}
        >
          <Users size={20} color={activeTab === 'drivers' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'drivers' && styles.activeTabText]}>
            Entregadores
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
          onPress={() => setActiveTab('settings')}
        >
          <Settings size={20} color={activeTab === 'settings' ? '#4A90E2' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>
            Configurações
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'drivers' && renderDrivers()}
        {activeTab === 'settings' && renderSettings()}
      </ScrollView>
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
  dashboard: {
    padding: 16,
  },
  welcomeText: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#333',
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  statNumber: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#333',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textAlign: 'center',
  },
  imageUploadCard: {
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#4A90E2',
  },
  imageUploadText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#4A90E2',
    marginTop: 8,
    marginBottom: 16,
  },
  currentImage: {
    width: 120,
    height: 80,
    borderRadius: 8,
  },
  settingsContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#4A90E2',
    marginBottom: 16,
    marginTop: 8,
  },
  settingItem: {
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 8,
  },
  settingInput: {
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
  driversContent: {
    padding: 16,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textAlign: 'center',
    marginTop: 32,
  },
  driverCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  driverInfo: {
    marginBottom: 12,
  },
  driverName: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 4,
  },
  driverDetails: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
    marginBottom: 2,
  },
  driverEmail: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
  },
  driverActions: {
    flexDirection: 'row',
    gap: 12,
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#FF4444',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
});