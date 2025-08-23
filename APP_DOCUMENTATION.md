# 📖 Documentação Completa do App ASCOM Traz

## 🎯 Visão Geral

O **ASCOM Traz** é um aplicativo de delivery focado em fortalecer a economia das periferias de Vila Velha. O app conecta entregadores locais com clientes da região, valorizando o trabalho da comunidade e mantendo a renda circulando no próprio bairro.

## 👥 Tipos de Usuários

### 1. **Cliente**
- Pessoa que precisa de entregas
- Cadastro automático aprovado
- Acessa painel para solicitar corridas

### 2. **Entregador** 
- Pessoa que faz as entregas (moto, bicicleta, a pé, carro)
- Cadastro fica "Em Análise" até aprovação do admin
- Pode acessar painel mesmo pendente, mas não recebe corridas

### 3. **Administrador**
- Gerencia toda a plataforma
- Aprova/rejeita entregadores
- Define tarifas e configurações
- Login: cliente.ascomtraz.orangecode@hotmail.com / Ascom@2025

## 🏠 Tela Inicial (Landing Page)

### Layout
- **Design limpo e objetivo**: sem poluição visual
- **Frase principal**: "Conecte-se, entregue, transforme sua renda e sua quebrada!"
- **Subtexto explicativo**: sobre valorização de entregadores das periferias
- **Imagem hero**: Motoboy entregando (configurável pelo admin)

### Elementos Principais
1. **Menu três pontos (canto superior direito)**
   - Abre dropdown com opções: Quem Somos, Entregadores, Comércio, Impacto, Como Funciona
   - Cada opção abre **janela flutuante modal**, não scroll

2. **Três botões principais**:
   - "Sou entregador, quero me cadastrar" → Formulário de cadastro entregador
   - "Sou cliente, preciso de entregas" → Formulário de cadastro cliente  
   - "Login" → Formulário de login

### Cores do Design
- **Azul claro**: #A7D8FF (destaques e cabeçalhos)
- **Branco**: #FFFFFF (fundo principal)
- **Laranja**: #FF9500 (botões de ação e alertas)

## 📱 Modais Informativos

### 1. Modal "Quem Somos"
- **Título**: "A ASCOM é uma Associação Comunitária de Desenvolvimento da Vida Humana"
- **Subtítulo**: Reconhecimento oficial da Prefeitura de Vila Velha
- **Seções**:
  - Nossa Missão (valorizar entregadores das periferias)
  - Reconhecimento Oficial (utilidade pública)
  - Transformando Vidas Através da Tecnologia
- **Frase destaque**: "Transformando Comunidades, Uma Entrega por Vez"

### 2. Modal "Entregadores"
- **Título**: "Entregador, Seu Corre Vale Mais Aqui!"
- **Benefícios** (grid 2x3):
  - Trabalhe Perto de Casa
  - Comissões Melhores  
  - Renda Extra ou Principal
  - Cadastro Seguro
  - Autonomia
  - Suporte Direto
- **Botão inativo**: "Cadastre-se como Entregador" (apenas visual)
- **Frase destaque**: Sobre revolução das entregas na periferia

### 3. Modal "Comércio"
- **Título**: "Comércio Local, Entregas Rápidas e que Fortaleza o Bairro!"
- **Benefícios para empresas** (grid 2x3):
  - Entregas Rápidas
  - Tecnologia Acessível
  - Entregadores Comprometidos
  - Fortaleza a Economia Local
  - Suporte Dedicado
  - Preços Competitivos

### 4. Modal "Impacto"
- **Título**: "A Diferença que Faz a Diferença na Sua Comunidade"
- **Seções**:
  - Por Que Somos Diferentes (foco nas periferias)
  - Nosso Impacto Real (economia local e dignidade)
- **Frase destaque**: "Transformando Comunidades, Uma Entrega por Vez"

### 5. Modal "Como Funciona"
- **Título**: "Destaque Sua Quebrada. Faça Parte da Mudança!"
- **Timeline de 3 passos**:
  1. **Cadastre-se**: Registro rápido como entregador ou cliente
  2. **Conecte-se**: Receber ou fazer pedidos na comunidade
  3. **Transformar**: Gerar renda e fortalecer a quebrada
- **Botões ativos**: "Cadastrar como Entregador" e "Cadastrar como Cliente"
- **Frase destaque**: Convite para participar da transformação

## 📝 Formulários de Cadastro

### Formulário de Entregador
**Campos obrigatórios**:
- **Informações Pessoais**: Nome, email, senha, telefone, CPF, data nascimento, endereço
- **Tipo de Veículo**: A pé, bicicleta, moto, carro
  - Se moto/carro: modelo obrigatório
- **Habilitação**: Possui CNH? Se sim, tipo (A, B, AB, D, E)
- **Disponibilidade**: Manhã, tarde, noite (múltipla escolha)
- **Documentos**: Foto pessoal + foto dos documentos (upload obrigatório)

**Processo**:
1. Validação de campos obrigatórios
2. Upload de imagens para Supabase Storage
3. Criação de usuário no Supabase Auth
4. Inserção de dados na tabela `users` e `driver_details`
5. Status inicial: "Em Análise"
6. Sucesso: "Cadastro enviado! Aguarde aprovação do administrador."

### Formulário de Cliente
**Campos obrigatórios**:
- Nome, email, senha, telefone, CPF, data nascimento, endereço

**Processo**:
1. Validação de campos
2. Criação de usuário no Supabase Auth
3. Inserção na tabela `users`
4. Status automático: "Aprovado"
5. Sucesso: "Cadastro realizado com sucesso!"

### Formulário de Login
**Campos**: Email e senha
**Processo**:
1. Autenticação via Supabase Auth
2. Busca perfil do usuário
3. Redirecionamento automático baseado no tipo:
   - Admin → `/panels/admin`
   - Entregador → `/panels/driver`
   - Cliente → `/panels/client`

## 🛡️ Painel do Administrador

### Acesso
- **Email**: cliente.ascomtraz.orangecode@hotmail.com
- **Senha**: Ascom@2025
- **Auto-reconhecimento**: Sistema identifica tipo "admin" e direciona automaticamente

### Abas/Seções

#### 1. **Dashboard**
- **Boas-vindas**: "Bem-vindo, [Nome do Admin]"
- **Cards de estatísticas**:
  - Entregadores Pendentes (número)
  - Saldo da Plataforma (R$ valor)
- **Upload de imagem hero**: Botão para alterar imagem da tela inicial
  - Upload direto para Supabase Storage
  - Atualiza setting `hero_image_url`

#### 2. **Entregadores**
- **Lista de entregadores pendentes**:
  - Nome, tipo de veículo, telefone, email
  - Botões: "Aprovar" (verde) e "Rejeitar" (vermelho)
- **Ações**:
  - Aprovar: muda status para "approved" → entregador pode receber corridas
  - Rejeitar: muda status para "rejected"
- **Visualização de documentos**: Fotos enviadas no cadastro

#### 3. **Configurações**
- **Tarifas por tipo de veículo**:
  - Preço por km (A pé): R$ [valor editável]
  - Preço por km (Bicicleta): R$ [valor editável]  
  - Preço por km (Moto): R$ [valor editável]
  - Preço por km (Carro): R$ [valor editável]
- **Taxa de comissão**: % editável que fica para a plataforma
- **WhatsApp de suporte**: Número que aparece nos outros painéis
- **Histórico de alterações**: Data e hora de cada mudança de tarifa

### Funcionalidades Técnicas
- **Banco**: Tabela `app_settings` para configurações
- **Storage**: Bucket para imagens do hero e documentos
- **RLS**: Admin tem acesso total a todas as tabelas
- **Real-time**: Atualizações instantâneas quando aprovar entregadores

## 🏍️ Painel do Entregador

### Acesso
- **Disponível desde o cadastro**: Mesmo com status "Em Análise"
- **Funcionalidades limitadas**: Só recebe corridas após aprovação admin

### Abas/Seções

#### 1. **Início/Dashboard**
- **Banner de status** (se pendente):
  - "Seu cadastro está em análise. Você poderá receber corridas após aprovação."
  - Botão "Contatar Suporte" → WhatsApp direto
- **Card de disponibilidade**:
  - Toggle: Disponível/Indisponível
  - Atualiza campo `is_available` na tabela `driver_details`
- **Card de saldo**:
  - Exibe saldo atual (R$ valor)
  - Soma de todas as corridas menos comissões e saques
- **Corrida atual** (se houver):
  - Endereços de origem → destino
  - Valor da corrida
  - Status atual
- **Corridas disponíveis** (se aprovado):
  - Lista de corridas pendentes num raio de 1-15km
  - Para cada corrida: origem → destino, valor, distância
  - Botão "Aceitar" (muda status para "accepted")

#### 2. **Histórico**
- Lista de todas as corridas realizadas
- Data, horário, valor, origem → destino
- Status: Concluída, Cancelada, etc.
- Avaliações recebidas dos clientes

#### 3. **Perfil/Configurações**
- **Editar dados pessoais**: Nome, telefone, foto
- **Editar dados do veículo**: Modelo, documentos
- **Configurar chave PIX**: Para receber saques
- **Histórico financeiro**: Corridas, comissões, saques

### Funcionalidades Técnicas
- **GPS em tempo real**: Localização para cálculo de proximidade
- **Notificações push**: Novas corridas disponíveis
- **Gestão de saldo**: 
  - Corridas cartão/PIX: saldo positivo automático
  - Corridas dinheiro: desconto de comissão (pode ficar negativo)
  - Saque via PIX: integração Mercado Pago

### Botão de Suporte (FAB)
- **Posição**: Floating Action Button no canto inferior direito
- **Ação**: Abre WhatsApp com número configurado pelo admin
- **Mensagem padrão**: "Olá, preciso de suporte."

## 🛒 Painel do Cliente

### Acesso
- **Após cadastro**: Aprovação automática, acesso imediato

### Abas/Seções

#### 1. **Início/Dashboard**
- **Boas-vindas**: "Olá, [Primeiro Nome]!"
- **Botão principal**: "Solicitar Corrida" (grande, centralizado)
- **Últimas 3 corridas**: Origem → destino, valor, status

#### 2. **Solicitar Corrida** (Modal)
- **Endereços**:
  - Retirada: input text + botão "usar localização atual" (GPS)
  - Entrega: input text
- **Mapa em tempo real**: Exibe rota calculada
- **Seleção de transporte** (múltipla escolha):
  - A pé 🚶, Bicicleta 🚲, Moto 🏍️, Carro 🚗
  - **Preço total** para cada tipo (não por km)
  - Cliente pode escolher múltiplos → notifica entregadores dos tipos selecionados
- **Tempo estimado**: Para cada tipo de transporte
- **Forma de pagamento**: Cartão, PIX, Dinheiro
- **Botão**: "Confirmar Corrida"

**Fluxo após confirmação**:
1. Cria entrada na tabela `rides`
2. Notifica entregadores próximos dos tipos selecionados
3. Aguarda aceitação
4. Exibe entregador que aceitou + localização em tempo real

#### 3. **Histórico**
- **Lista completa de corridas**:
  - Data, horário, origem → destino
  - Valor pago, método de pagamento
  - Status: Concluída, Cancelada, Em andamento
- **Detalhes de cada corrida**: Rota, horários, valores
- **Avaliação de entregador**: Nota (1-5 estrelas) + comentário

#### 4. **Pagamentos**
- **Métodos salvos**: Cartões cadastrados
- **Adicionar cartão**: Via Mercado Pago
- **Histórico de pagamentos**: Todas as transações
- **Créditos**: Se houver sistema pré-pago (futuro)

#### 5. **Perfil/Configurações**
- **Editar dados**: Nome, telefone, email, endereço
- **Alterar senha**: Redefinição segura
- **Preferências**:
  - Transporte favorito (padrão nas solicitações)
  - Método de pagamento padrão

### Funcionalidades Técnicas
- **GPS integrado gratuito**: Para localização automática
- **Notificações em tempo real**:
  - Entregador aceitou corrida
  - Entregador chegou no ponto de retirada  
  - Entrega concluída
- **Mapa integrado**: Visualização de rota em tempo real
- **Layout mobile-first**: Botões grandes, navegação intuitiva

## 💳 Sistema de Pagamentos (Mercado Pago)

### Configuração
```javascript
Public Key: APP_USR-682a555f-c13a-400c-b4ac-9dac45ad6f8a
Access Token: APP_USR-80132460861
Client ID: 8013246086146161  
Client Secret: EErc0xgTK6vZQsyzkOIK
```

### Fluxos de Pagamento

#### 1. **Cartão de Crédito**
1. Cliente escolhe cartão (salvo ou novo)
2. Mercado Pago processa pagamento
3. **Divisão automática**:
   - Taxa admin (% configurável) → saldo administrador
   - Restante → saldo entregador
4. Corrida liberada apenas após pagamento aprovado

#### 2. **PIX**
1. Sistema gera QR Code via Mercado Pago
2. Cliente paga via banco/app
3. Validação automática
4. Divisão igual ao cartão
5. Corrida liberada após confirmação

#### 3. **Dinheiro**
1. Cliente paga direto ao entregador
2. **Débito automático**: Taxa admin descontada do saldo do entregador
3. **Saldo negativo permitido**: Se entregador não tem saldo suficiente
4. **Compensação**: Próximas corridas abatam o valor devido

### Gestão de Saldos
- **Entregador**: Recebe valor das corridas - comissão
- **Admin**: Recebe todas as comissões
- **Saques**: Ambos podem sacar via PIX a qualquer momento
- **Limite**: Não pode sacar mais que o saldo disponível
- **Automação total**: Sem aprovação manual de saques

## 🗃️ Banco de Dados (Supabase)

### Tabela `users`
```sql
- id (uuid, pk)
- email (text, unique) 
- full_name (text)
- phone (text)
- cpf (text)
- birth_date (date)
- address (text)
- user_type (enum: client, driver, admin)
- status (enum: pending, approved, rejected)
- balance (decimal, default 0)
- pix_key (text)
- profile_image_url (text)
- created_at (timestamp)
```

### Tabela `driver_details`
```sql
- id (uuid, pk)
- user_id (uuid → users.id)
- vehicle_type (enum: foot, bicycle, motorcycle, car)
- vehicle_model (text)
- has_license (boolean)
- license_type (text)
- availability (text array: morning, afternoon, evening)
- documents_url (text)
- is_available (boolean, default true)
- created_at (timestamp)
```

### Tabela `rides`
```sql
- id (uuid, pk)
- client_id (uuid → users.id)
- driver_id (uuid → users.id)
- pickup_address (text)
- delivery_address (text)
- pickup_lat, pickup_lng (decimal)
- delivery_lat, delivery_lng (decimal)
- distance_km (decimal)
- vehicle_types (text array)
- total_price (decimal)
- payment_method (enum: card, pix, cash)
- status (enum: pending, accepted, in_progress, completed, cancelled)
- driver_rating (integer 1-5)
- driver_comment (text)
- estimated_time (integer, minutes)
- created_at, completed_at (timestamp)
```

### Tabela `transactions`
```sql
- id (uuid, pk)
- user_id (uuid → users.id)
- ride_id (uuid → rides.id)
- transaction_type (enum: payment, commission, withdrawal)
- amount (decimal)
- payment_method (enum: card, pix, cash)
- mercado_pago_id (text)
- status (enum: pending, completed, failed)
- created_at (timestamp)
```

### Tabela `app_settings`
```sql
- id (uuid, pk)
- setting_key (text, unique)
- setting_value (text)
- created_at, updated_at (timestamp)
```

**Settings iniciais**:
- `commission_rate`: 10 (%)
- `price_per_km_foot`: 2.50
- `price_per_km_bicycle`: 3.00  
- `price_per_km_motorcycle`: 4.50
- `price_per_km_car`: 6.00
- `support_whatsapp`: +5527999999999
- `hero_image_url`: URL da imagem principal

### Row Level Security (RLS)
- **Users**: Cada usuário só acessa próprios dados + admin vê tudo
- **Driver_details**: Entregador só vê próprios dados + admin vê tudo
- **Rides**: Cliente/entregador só vê próprias corridas + admin vê tudo
- **Transactions**: Usuário só vê próprias transações + admin vê tudo
- **App_settings**: Apenas admin pode ler/alterar

## 🔄 Fluxos Principais

### 1. **Fluxo de Cadastro Entregador**
```
Tela inicial → Formulário → Upload docs → Criação no Supabase → 
Status "Em Análise" → Acesso ao painel (limitado) → 
Aguarda aprovação admin → Recebe corridas
```

### 2. **Fluxo de Cadastro Cliente**
```
Tela inicial → Formulário → Criação no Supabase → 
Status "Aprovado" → Acesso imediato ao painel → Pode solicitar corridas
```

### 3. **Fluxo de Corrida Completa**
```
Cliente solicita → Sistema calcula preço → Cliente confirma pagamento →
Notifica entregadores próximos → Entregador aceita → 
Cliente recebe notificação → Rastreamento em tempo real →
Entrega concluída → Divisão automática dos valores → 
Avaliação opcional
```

### 4. **Fluxo de Pagamento**
```
Cartão/PIX: Mercado Pago processa → Divisão automática → Saldos atualizados
Dinheiro: Entregador recebe direto → Comissão debitada do saldo → 
Possível saldo negativo → Compensação em próximas corridas
```

### 5. **Fluxo de Saque**
```
Usuário solicita saque → Verifica saldo disponível → 
Integração Mercado Pago → Transferência PIX automática → 
Atualização do saldo → Registro na transaction history
```

## 🔔 Sistema de Notificações

### Para Entregadores
- Nova corrida disponível próxima
- Corrida cancelada pelo cliente
- Mensagens do suporte/admin
- Pagamento processado

### Para Clientes  
- Entregador aceitou sua corrida
- Entregador chegou no local de retirada
- Entrega foi concluída
- Problemas com pagamento

### Para Admin
- Novo entregador cadastrado (pendente aprovação)
- Problemas técnicos na plataforma
- Alertas de saldo negativo de entregadores

## 🗺️ Sistema de GPS e Mapas

### Integração
- **OpenStreetMap**: Mapas gratuitos
- **Expo Location**: Para GPS nativo
- **Cálculo de distância**: Fórmula Haversine
- **Tempo estimado**: Baseado em velocidades médias por veículo

### Funcionalidades
- **Localização atual**: Cliente pode usar GPS para endereço de retirada
- **Rastreamento em tempo real**: Entregador compartilha localização durante corrida
- **Cálculo de preço**: Distância × tarifa por km do tipo de veículo
- **Rota otimizada**: Exibição da melhor rota no mapa

## 🔐 Segurança e Permissões

### Permissões Solicitadas
- **Localização**: GPS em tempo real para rotas
- **Câmera**: Fotos de perfil e documentos
- **Galeria**: Seleção de imagens existentes
- **Notificações**: Alertas de corridas e status
- **Internet**: Comunicação com servidor
- **Armazenamento**: Cache local de mapas e imagens
- **Telefone**: Ligações diretas (opcional)
- **Vibração**: Alertas importantes

### Segurança dos Dados
- **Supabase Auth**: Autenticação segura com JWT
- **RLS Policies**: Isolamento completo entre usuários
- **Upload seguro**: Supabase Storage com validação
- **Criptografia**: Senhas hasheadas, comunicação HTTPS
- **Validação**: Todos os inputs validados no frontend e backend

## 🎨 Design System

### Cores
- **Primária**: #4A90E2 (azul) - botões principais, destaques
- **Secundária**: #A7D8FF (azul claro) - headers, backgrounds
- **Accent**: #FF9500 (laranja) - alertas, FABs, bordas de destaque
- **Neutra**: #FFFFFF (branco) - backgrounds principais
- **Texto**: #333333 (escuro), #666666 (secundário), #999999 (placeholder)

### Tipografia
- **Inter Regular**: Textos corridos, labels
- **Inter SemiBold**: Subtítulos, botões
- **Inter Bold**: Títulos principais, valores em destaque

### Componentes
- **Botões**: Arredondados (12px), padding 16px vertical
- **Cards**: Background #F8F9FA, border-radius 12px, border-left destacada
- **Modais**: Fundo 90% largura, 80% altura, border-radius 16px
- **Inputs**: Background #F8F9FA, border #E5E5E5, padding 12px

## 📊 Métricas e Analytics

### Dashboard Admin
- Número de corridas por dia/semana/mês
- Receita total por método de pagamento
- Avaliação média dos entregadores
- Entregadores ativos vs inativos
- Saldo total da plataforma

### Relatórios
- Entregadores com maior número de corridas
- Clientes mais ativos
- Horários de pico
- Regiões com mais demanda
- Performance financeira mensal

## 🔧 Configurações Técnicas

### Estrutura de Arquivos
```
app/
├── (tabs)/
│   └── index.tsx (tela inicial)
├── auth/
│   ├── driver-signup.tsx
│   ├── client-signup.tsx
│   └── login.tsx
├── panels/
│   ├── admin.tsx
│   ├── driver.tsx
│   └── client.tsx
└── _layout.tsx

lib/
├── supabase.ts (cliente)
├── auth.ts (serviços de autenticação)
├── mercadopago.ts (integração pagamentos)
├── gps.ts (serviços de localização)
└── permissions.ts (gerenciamento de permissões)

components/
├── LoadingOverlay.tsx
└── PermissionGuard.tsx

types/
└── database.ts (tipos TypeScript)
```

### Dependências Principais
- **expo**: Framework principal
- **@supabase/supabase-js**: Banco de dados e auth
- **expo-location**: GPS e mapas
- **expo-image-picker**: Upload de imagens
- **expo-notifications**: Push notifications
- **react-native-maps**: Mapas nativos
- **@expo-google-fonts/inter**: Tipografia

## 🚀 Deploy e Distribuição

### Desenvolvimento
```bash
npm run dev
```
- Abre no navegador + Expo Go para teste

### Build Android (APK)
```bash
eas build --platform android --profile production
```
- Gera APK para Google Play Store

### Build iOS (IPA)  
```bash
eas build --platform ios --profile production
```
- Gera IPA para Apple App Store

### Publicação
1. **Google Play**: Upload do APK + metadados
2. **Apple Store**: Upload do IPA + Review da Apple
3. **Expo OTA**: Updates instantâneos sem republicar

## ⚡ Performance e Otimizações

### Carregamento
- **Lazy loading**: Componentes carregados sob demanda
- **Image caching**: Cache automático de imagens
- **Offline support**: Dados básicos funcionam offline
- **Bundle optimization**: Code splitting automático

### UX/UI
- **Loading states**: Feedback visual em todas as ações
- **Error handling**: Mensagens claras de erro
- **Skeleton screens**: Placeholders durante carregamento
- **Gesture feedback**: Animações suaves de transição

## 🛠️ Manutenção e Suporte

### Logs e Monitoramento
- **Expo Analytics**: Métricas de uso do app
- **Supabase Logs**: Logs de banco e auth
- **Error Tracking**: Crashlytics para erros

### Backup e Segurança
- **Backup automático**: Supabase faz backup diário
- **SSL**: Toda comunicação criptografada
- **Auth tokens**: Renovação automática
- **Rate limiting**: Proteção contra spam

### Atualizações
- **OTA Updates**: Expo permite updates instantâneos
- **Version control**: Git para controle de código
- **Testing**: Testes automatizados antes do deploy

---

**Esta documentação cobre 100% das funcionalidades especificadas para o App ASCOM Traz. Cada fluxo, tela, formulário e integração está detalhadamente explicado conforme suas especificações originais.**