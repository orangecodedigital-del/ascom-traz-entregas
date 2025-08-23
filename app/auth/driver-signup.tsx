import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { X, Upload, Check } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

type VehicleType = 'foot' | 'bicycle' | 'motorcycle' | 'car';

export default function DriverSignupScreen() {
  const { signUp } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    cpf: '',
    birth_date: '',
    address: '',
    vehicle_type: '' as VehicleType,
    vehicle_model: '',
    has_license: false,
    license_type: '',
    availability: [] as string[],
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [documentsImage, setDocumentsImage] = useState<string | null>(null);

  const vehicleOptions = [
    { value: 'foot', label: 'A pé' },
    { value: 'bicycle', label: 'Bicicleta' },
    { value: 'motorcycle', label: 'Moto' },
    { value: 'car', label: 'Carro' },
  ];

  const availabilityOptions = [
    { value: 'morning', label: 'Manhã' },
    { value: 'afternoon', label: 'Tarde' },
    { value: 'evening', label: 'Noite' },
  ];

  const licenseOptions = [
    { value: 'A', label: 'A' },
    { value: 'B', label: 'B' },
    { value: 'AB', label: 'AB' },
    { value: 'D', label: 'D' },
    { value: 'E', label: 'E' },
  ];

  const pickImage = async (type: 'profile' | 'documents') => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        if (type === 'profile') {
          setProfileImage(result.assets[0].uri);
        } else {
          setDocumentsImage(result.assets[0].uri);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Erro', 'Erro ao selecionar imagem.');
    }
  };

  const uploadImage = async (uri: string, fileName: string): Promise<string | null> => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const arrayBuffer = await new Response(blob).arrayBuffer();
      
      const { data, error } = await supabase.storage
        .from('user-uploads')
        .upload(`${Date.now()}-${fileName}`, arrayBuffer, {
          contentType: 'image/jpeg',
        });

      if (error) throw error;
      
      const { data: publicUrlData } = supabase.storage
        .from('user-uploads')
        .getPublicUrl(data.path);

      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  };

  const toggleAvailability = (value: string) => {
    setFormData(prev => ({
      ...prev,
      availability: prev.availability.includes(value)
        ? prev.availability.filter(item => item !== value)
        : [...prev.availability, value]
    }));
  };

  const handleSubmit = async () => {
    if (!formData.full_name || !formData.email || !formData.password || !formData.phone || 
        !formData.cpf || !formData.birth_date || !formData.address || !formData.vehicle_type) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if ((formData.vehicle_type === 'motorcycle' || formData.vehicle_type === 'car') && !formData.vehicle_model) {
      Alert.alert('Erro', 'Por favor, informe o modelo do veículo.');
      return;
    }

    if (!profileImage || !documentsImage) {
      Alert.alert('Erro', 'Por favor, envie sua foto e documentos.');
      return;
    }

    setLoading(true);

    try {
      // Upload images
      const profileImageUrl = await uploadImage(profileImage, 'profile.jpg');
      const documentsImageUrl = await uploadImage(documentsImage, 'documents.jpg');

      if (!profileImageUrl || !documentsImageUrl) {
        throw new Error('Erro ao fazer upload das imagens');
      }

      // Create user account
      await signUp(formData.email, formData.password, {
        full_name: formData.full_name,
        phone: formData.phone,
        cpf: formData.cpf,
        birth_date: formData.birth_date,
        address: formData.address,
        user_type: 'driver',
        status: 'pending',
        profile_image_url: profileImageUrl,
      });

      // Get current user to create driver details
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Create driver details
        const { error: driverError } = await supabase
          .from('driver_details')
          .insert({
            user_id: user.id,
            vehicle_type: formData.vehicle_type,
            vehicle_model: formData.vehicle_model || null,
            has_license: formData.has_license,
            license_type: formData.license_type || null,
            availability: formData.availability,
            documents_url: documentsImageUrl,
          });

        if (driverError) throw driverError;
      }

      Alert.alert(
        'Sucesso!', 
        'Cadastro enviado! Aguarde aprovação do administrador.',
        [{ text: 'OK', onPress: () => router.replace('/panels/driver') }]
      );
    } catch (error: any) {
      console.error('Signup error:', error);
      Alert.alert('Erro', error.message || 'Erro ao criar cadastro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <X size={24} color="#666" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cadastro de Entregador</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          {/* Personal Information */}
          <Text style={styles.sectionTitle}>Informações Pessoais</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome completo *</Text>
            <TextInput
              style={styles.input}
              value={formData.full_name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, full_name: text }))}
              placeholder="Digite seu nome completo"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-mail *</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
              placeholder="seu@email.com"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Senha *</Text>
            <TextInput
              style={styles.input}
              value={formData.password}
              onChangeText={(text) => setFormData(prev => ({ ...prev, password: text }))}
              placeholder="Digite sua senha"
              placeholderTextColor="#999"
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Telefone *</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
              placeholder="(27) 99999-9999"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>CPF *</Text>
            <TextInput
              style={styles.input}
              value={formData.cpf}
              onChangeText={(text) => setFormData(prev => ({ ...prev, cpf: text }))}
              placeholder="000.000.000-00"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data de nascimento *</Text>
            <TextInput
              style={styles.input}
              value={formData.birth_date}
              onChangeText={(text) => setFormData(prev => ({ ...prev, birth_date: text }))}
              placeholder="DD/MM/AAAA"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Endereço completo *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.address}
              onChangeText={(text) => setFormData(prev => ({ ...prev, address: text }))}
              placeholder="Rua, número, bairro, cidade"
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Vehicle Information */}
          <Text style={styles.sectionTitle}>Tipo de Veículo</Text>
          
          <View style={styles.radioGroup}>
            {vehicleOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.radioOption,
                  formData.vehicle_type === option.value && styles.radioOptionSelected
                ]}
                onPress={() => setFormData(prev => ({ ...prev, vehicle_type: option.value as VehicleType }))}
              >
                <View style={[
                  styles.radioCircle,
                  formData.vehicle_type === option.value && styles.radioCircleSelected
                ]}>
                  {formData.vehicle_type === option.value && (
                    <Check size={16} color="#FFFFFF" />
                  )}
                </View>
                <Text style={styles.radioLabel}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {(formData.vehicle_type === 'motorcycle' || formData.vehicle_type === 'car') && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Modelo do {formData.vehicle_type === 'motorcycle' ? 'moto' : 'carro'} *</Text>
              <TextInput
                style={styles.input}
                value={formData.vehicle_model}
                onChangeText={(text) => setFormData(prev => ({ ...prev, vehicle_model: text }))}
                placeholder="Ex: Honda CG 160, Toyota Corolla"
                placeholderTextColor="#999"
              />
            </View>
          )}

          {/* License Information */}
          <Text style={styles.sectionTitle}>Habilitação</Text>
          
          <TouchableOpacity
            style={[styles.checkboxContainer, formData.has_license && styles.checkboxSelected]}
            onPress={() => setFormData(prev => ({ ...prev, has_license: !prev.has_license }))}
          >
            <View style={[styles.checkbox, formData.has_license && styles.checkboxChecked]}>
              {formData.has_license && <Check size={16} color="#FFFFFF" />}
            </View>
            <Text style={styles.checkboxLabel}>Possui CNH</Text>
          </TouchableOpacity>

          {formData.has_license && (
            <View style={styles.radioGroup}>
              <Text style={styles.label}>Tipo da CNH *</Text>
              <View style={styles.licenseGrid}>
                {licenseOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.licenseOption,
                      formData.license_type === option.value && styles.licenseOptionSelected
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, license_type: option.value }))}
                  >
                    <Text style={[
                      styles.licenseText,
                      formData.license_type === option.value && styles.licenseTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Availability */}
          <Text style={styles.sectionTitle}>Disponibilidade</Text>
          
          <View style={styles.checkboxGroup}>
            {availabilityOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.checkboxContainer,
                  formData.availability.includes(option.value) && styles.checkboxSelected
                ]}
                onPress={() => toggleAvailability(option.value)}
              >
                <View style={[
                  styles.checkbox,
                  formData.availability.includes(option.value) && styles.checkboxChecked
                ]}>
                  {formData.availability.includes(option.value) && (
                    <Check size={16} color="#FFFFFF" />
                  )}
                </View>
                <Text style={styles.checkboxLabel}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Documents */}
          <Text style={styles.sectionTitle}>Documentos</Text>
          
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => pickImage('profile')}
          >
            <Upload size={20} color="#4A90E2" />
            <Text style={styles.uploadText}>
              {profileImage ? 'Foto selecionada ✓' : 'Sua foto *'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => pickImage('documents')}
          >
            <Upload size={20} color="#4A90E2" />
            <Text style={styles.uploadText}>
              {documentsImage ? 'Documento selecionado ✓' : 'Foto dos documentos *'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Cadastrando...' : 'Cadastrar Entregador'}
            </Text>
          </TouchableOpacity>
        </View>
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#4A90E2',
    marginTop: 24,
    marginBottom: 16,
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  radioGroup: {
    marginBottom: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    marginBottom: 8,
  },
  radioOptionSelected: {
    borderColor: '#4A90E2',
    backgroundColor: '#F0F8FF',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: '#4A90E2',
    backgroundColor: '#4A90E2',
  },
  radioLabel: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#333',
  },
  licenseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  licenseOption: {
    backgroundColor: '#F8F9FA',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    minWidth: 50,
    alignItems: 'center',
  },
  licenseOptionSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  licenseText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
  },
  licenseTextSelected: {
    color: '#FFFFFF',
  },
  checkboxGroup: {
    gap: 8,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
  },
  checkboxSelected: {
    borderColor: '#4A90E2',
    backgroundColor: '#F0F8FF',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    borderColor: '#4A90E2',
    backgroundColor: '#4A90E2',
  },
  checkboxLabel: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#333',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#4A90E2',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  uploadText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#4A90E2',
    marginLeft: 8,
  },
  submitButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 24,
  },
  submitButtonDisabled: {
    backgroundColor: '#999',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
});