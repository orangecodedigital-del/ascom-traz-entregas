import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { MoveVertical as MoreVertical, X } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

const { width, height } = Dimensions.get('window');

interface AppSetting {
  setting_key: string;
  setting_value: string;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showDriversModal, setShowDriversModal] = useState(false);
  const [showCommerceModal, setShowCommerceModal] = useState(false);
  const [showImpactModal, setShowImpactModal] = useState(false);
  const [showHowItWorksModal, setShowHowItWorksModal] = useState(false);
  const [heroImageUrl, setHeroImageUrl] = useState('https://images.pexels.com/photos/4391470/pexels-photo-4391470.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1');

  useEffect(() => {
    if (user) {
      // Redirect based on user type
      if (user.user_type === 'admin') {
        router.replace('/panels/admin');
      } else if (user.user_type === 'driver') {
        router.replace('/panels/driver');
      } else if (user.user_type === 'client') {
        router.replace('/panels/client');
      }
    }
  }, [user]);

  useEffect(() => {
    loadHeroImage();
  }, []);

  const loadHeroImage = async () => {
    try {
      const { data } = await supabase
        .from('app_settings')
        .select('setting_value')
        .eq('setting_key', 'hero_image_url')
        .single();
      
      if (data?.setting_value) {
        setHeroImageUrl(data.setting_value);
      }
    } catch (error) {
      console.error('Error loading hero image:', error);
    }
  };

  const handleDriverSignup = () => {
    setShowMenu(false);
    router.push('/auth/driver-signup');
  };

  const handleClientSignup = () => {
    setShowMenu(false);
    router.push('/auth/client-signup');
  };

  const handleLogin = () => {
    setShowMenu(false);
    router.push('/auth/login');
  };

  const ModalWrapper = ({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) => (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X size={24} color="#666" />
          </TouchableOpacity>
          <ScrollView showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header with menu */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={() => setShowMenu(!showMenu)}
          >
            <MoreVertical size={24} color="#4A90E2" />
          </TouchableOpacity>
        </View>

        {/* Menu dropdown */}
        {showMenu && (
          <View style={styles.menuDropdown}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowAboutModal(true);
              }}
            >
              <Text style={styles.menuItemText}>Quem Somos</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowDriversModal(true);
              }}
            >
              <Text style={styles.menuItemText}>Entregadores</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowCommerceModal(true);
              }}
            >
              <Text style={styles.menuItemText}>Comércio</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowImpactModal(true);
              }}
            >
              <Text style={styles.menuItemText}>Impacto</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowHowItWorksModal(true);
              }}
            >
              <Text style={styles.menuItemText}>Como Funciona</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.mainTitle}>
            Conecte-se, entregue, transforme sua renda e sua quebrada!
          </Text>
          
          <Text style={styles.subtitle}>
            Valorizamos entregadores das periferias, conectando talentos locais com 
            oportunidades reais de renda e fortalecendo o comércio de sua região.
          </Text>

          <Image
            source={{ uri: heroImageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.primaryButton}
              onPress={handleDriverSignup}
            >
              <Text style={styles.buttonText}>Sou entregador, quero me cadastrar</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.primaryButton}
              onPress={handleClientSignup}
            >
              <Text style={styles.buttonText}>Sou cliente, preciso de entregas</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryButton}
              onPress={handleLogin}
            >
              <Text style={styles.secondaryButtonText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* About Modal */}
      <ModalWrapper visible={showAboutModal} onClose={() => setShowAboutModal(false)}>
        <Text style={styles.modalTitle}>A ASCOM é uma Associação Comunitária de Desenvolvimento da Vida Humana</Text>
        <Text style={styles.modalSubtitle}>
          Nosso trabalho é reconhecido oficialmente pela Prefeitura de Vila Velha como entidade de utilidade pública
        </Text>
        
        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Nossa Missão</Text>
          <Text style={styles.sectionText}>
            Criamos a plataforma Traz Comunidade para valorizar entregadores das periferias, 
            conectando talentos locais com oportunidades reais. Nossa missão é revolucionar 
            o modelo de entrega da nossa comunidade, gerando renda e fortalecendo a economia local.
          </Text>
        </View>

        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Reconhecimento Oficial</Text>
          <Text style={styles.sectionText}>
            Reconhecido oficialmente pela Prefeitura de Vila Velha como uma entidade de 
            utilidade pública que reforça nosso compromisso com a transformação de comunidades periféricas.
          </Text>
        </View>

        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Transformando Vidas Através da Tecnologia</Text>
          <Text style={styles.sectionText}>
            Conectamos pessoas, fortalecemos comunidades e criamos oportunidades reais de 
            crescimento econômico nas periferias de Vila Velha.
          </Text>
        </View>

        <View style={styles.highlightBox}>
          <Text style={styles.highlightText}>
            Transformando Comunidades, Uma Entrega por Vez
          </Text>
        </View>
      </ModalWrapper>

      {/* Drivers Modal */}
      <ModalWrapper visible={showDriversModal} onClose={() => setShowDriversModal(false)}>
        <Text style={styles.modalTitle}>Entregador, Seu Corre Vale Mais Aqui!</Text>
        <Text style={styles.modalSubtitle}>
          Na Comunidade Ascom Traz, você, motoboy, motociclista ou autônomo, encontra 
          oportunidades reais de trabalho dentro da sua comunidade, onde os aplicativos 
          comuns não chegam. Chega de ser invisível. Aqui, você é protagonista de seu próprio faturamento.
        </Text>

        <View style={styles.benefitsGrid}>
          {[
            'Trabalhe Perto de Casa',
            'Comissões Melhores',
            'Renda Extra ou Principal',
            'Cadastro Seguro',
            'Autonomia',
            'Suporte Direto'
          ].map((benefit, index) => (
            <View key={index} style={styles.benefitCard}>
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.inactiveButton}>
          <Text style={styles.inactiveButtonText}>Cadastre-se como Entregador</Text>
        </TouchableOpacity>

        <View style={styles.highlightBox}>
          <Text style={styles.highlightText}>
            Faça Parte da Revolução das Entregas na Periferia. Conecte-se com sua 
            comunidade, valorize seu trabalho e transforme sua renda com oportunidades 
            que realmente fazem a diferença.
          </Text>
        </View>
      </ModalWrapper>

      {/* Commerce Modal */}
      <ModalWrapper visible={showCommerceModal} onClose={() => setShowCommerceModal(false)}>
        <Text style={styles.modalTitle}>Comércio Local, Entregas Rápidas e que Fortaleza o Bairro!</Text>
        <Text style={styles.modalSubtitle}>
          Empresas que precisam de entregas no bairro ou nas redondezas encontram na 
          Ascom Traz Comunidade uma solução ágil, sem complicação e que ainda contribui 
          para a economia local.
        </Text>

        <View style={styles.benefitsGrid}>
          {[
            'Entregas Rápidas',
            'Tecnologia Acessível',
            'Entregadores Comprometidos',
            'Fortaleza a Economia Local',
            'Suporte Dedicado',
            'Preços Competitivos'
          ].map((benefit, index) => (
            <View key={index} style={styles.benefitCard}>
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>
      </ModalWrapper>

      {/* Impact Modal */}
      <ModalWrapper visible={showImpactModal} onClose={() => setShowImpactModal(false)}>
        <Text style={styles.modalTitle}>A Diferença que Faz a Diferença na Sua Comunidade</Text>
        
        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Por Que Somos Diferentes</Text>
          <Text style={styles.sectionText}>
            Diferente dos grandes aplicativos, focamos exclusivamente nas periferias de Vila Velha, 
            garantindo que o dinheiro circule na própria comunidade e que os entregadores tenham 
            condições dignas de trabalho.
          </Text>
        </View>

        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Nosso Impacto Real</Text>
          <Text style={styles.sectionText}>
            Cada corrida realizada através da nossa plataforma fortalece a economia local, 
            gera renda para famílias da periferia e constrói uma rede de apoio mútuo dentro da comunidade.
          </Text>
        </View>

        <View style={styles.highlightBox}>
          <Text style={styles.highlightText}>
            Transformando Comunidades, Uma Entrega por Vez
          </Text>
        </View>
      </ModalWrapper>

      {/* How It Works Modal */}
      <ModalWrapper visible={showHowItWorksModal} onClose={() => setShowHowItWorksModal(false)}>
        <Text style={styles.modalTitle}>Destaque Sua Quebrada. Faça Parte da Mudança!</Text>
        <Text style={styles.modalSubtitle}>
          Em apenas 3 passos simples, você pode começar a transformar sua comunidade e sua renda.
        </Text>

        <View style={styles.stepsContainer}>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Cadastre-se</Text>
              <Text style={styles.stepDescription}>
                Faça seu cadastro como entregador ou cliente em poucos minutos
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Conecte-se</Text>
              <Text style={styles.stepDescription}>
                Conecte-se com sua comunidade e comece a receber ou fazer pedidos
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Transformar</Text>
              <Text style={styles.stepDescription}>
                Transforme sua renda e fortaleça a economia da sua quebrada
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.modalButtonContainer}>
          <TouchableOpacity style={styles.modalButton} onPress={handleDriverSignup}>
            <Text style={styles.modalButtonText}>Cadastrar como Entregador</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalButton} onPress={handleClientSignup}>
            <Text style={styles.modalButtonText}>Cadastrar como Cliente</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.highlightBox}>
          <Text style={styles.highlightText}>
            Pronto para começar? Junte-se a nós e seja parte da transformação que 
            sua comunidade precisa. Cada passo que você dá fortalece toda a quebrada!
          </Text>
        </View>
      </ModalWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    paddingTop: 20,
  },
  menuButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  menuDropdown: {
    position: 'absolute',
    top: 70,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 1000,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    fontFamily: 'Inter-Regular',
  },
  heroSection: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  heroImage: {
    width: width * 0.85,
    height: 200,
    borderRadius: 16,
    marginBottom: 32,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4A90E2',
  },
  secondaryButtonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxHeight: height * 0.8,
    width: width * 0.9,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 28,
  },
  modalSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#4A90E2',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
    lineHeight: 20,
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  benefitCard: {
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9500',
    flex: 1,
    minWidth: '45%',
  },
  benefitText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
  },
  inactiveButton: {
    backgroundColor: '#E5E5E5',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  inactiveButtonText: {
    color: '#999',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  highlightBox: {
    backgroundColor: '#FFF3E0',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF9500',
  },
  highlightText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FF9500',
    textAlign: 'center',
    lineHeight: 22,
  },
  stepsContainer: {
    marginBottom: 24,
  },
  step: {
    flexDirection: 'row',
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#333',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#666',
    lineHeight: 20,
  },
  modalButtonContainer: {
    gap: 12,
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
});