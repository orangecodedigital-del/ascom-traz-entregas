# 📱 Guia de Instalação do App ASCOM Traz

Este guia te ensina como transformar o código do app em um arquivo APK para Android e preparar para publicação nas lojas de aplicativos.

## 🚀 Pré-requisitos

Antes de começar, você precisa ter instalado no seu computador:

### 1. Node.js (versão 18 ou superior)
- Baixe em: https://nodejs.org/
- **O que é**: Node.js é o ambiente que executa JavaScript no seu computador
- **Por que precisa**: O Expo e React Native dependem do Node.js para funcionar

### 2. Git
- Baixe em: https://git-scm.com/
- **O que é**: Sistema de controle de versão para gerenciar o código
- **Por que precisa**: Para clonar o projeto e gerenciar versões

### 3. Expo CLI
```bash
npm install -g @expo/cli
```
- **O que é**: Ferramenta de linha de comando do Expo
- **Por que precisa**: Para fazer build e publicar o app

### 4. EAS CLI (para builds nativos)
```bash
npm install -g eas-cli
```
- **O que é**: Ferramenta para criar builds nativos (APK/IPA)
- **Por que precisa**: Para gerar o arquivo APK para Android e IPA para iOS

## 📦 Passo 1: Preparação do Projeto

### 1.1 Clone ou baixe o projeto
Se você tem o código em um repositório:
```bash
git clone [URL_DO_REPOSITORIO]
cd ascom-traz-app
```

### 1.2 Instale as dependências
```bash
npm install
```
- **O que faz**: Baixa todas as bibliotecas que o app precisa para funcionar

### 1.3 Configure o arquivo app.json
Abra o arquivo `app.json` e atualize as informações:

```json
{
  "expo": {
    "name": "ASCOM Traz",
    "slug": "ascom-traz",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/images/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#A7D8FF"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.ascom.traz"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#A7D8FF"
      },
      "package": "com.ascom.traz",
      "permissions": [
        "CAMERA",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "VIBRATE",
        "CALL_PHONE"
      ]
    },
    "web": {
      "favicon": "./assets/images/favicon.png"
    }
  }
}
```

## 🔧 Passo 2: Configuração do Supabase

### 2.1 Criar conta no Supabase
1. Acesse https://supabase.com/
2. Clique em "Start your project"
3. Crie uma conta gratuita
4. Crie um novo projeto

### 2.2 Configurar variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto:

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima
```

- **O que é**: Arquivo com configurações sensíveis do app
- **Como obter**: No painel do Supabase, vá em Settings > API

### 2.3 Executar migrações do banco
```bash
npx supabase db push
```
- **O que faz**: Cria todas as tabelas necessárias no banco de dados

## 🏗️ Passo 3: Testando o App Localmente

### 3.1 Executar em modo desenvolvimento
```bash
npm run dev
```
- **O que faz**: Inicia o servidor de desenvolvimento
- **Como usar**: Abre no navegador ou use o app Expo Go no celular

### 3.2 Testar funcionalidades
- Teste todos os formulários de cadastro
- Verifique se o login funciona
- Teste a navegação entre painéis
- Confirme se as permissões são solicitadas corretamente

## 📱 Passo 4: Gerando o APK (Android)

### 4.1 Configurar EAS
```bash
eas login
```
- **O que faz**: Faz login na sua conta Expo
- Crie uma conta em https://expo.dev/ se não tiver

### 4.2 Configurar build
```bash
eas build:configure
```
- **O que faz**: Cria o arquivo `eas.json` com configurações de build

### 4.3 Gerar APK para desenvolvimento
```bash
eas build --platform android --profile development
```
- **O que faz**: Cria um APK que você pode instalar diretamente no Android
- **Tempo**: Pode levar 10-20 minutos

### 4.4 Gerar APK para produção
```bash
eas build --platform android --profile production
```
- **O que faz**: Cria um APK otimizado para publicação na Play Store

## 🍎 Passo 5: Gerando para iOS (se necessário)

### 5.1 Gerar build para iOS
```bash
eas build --platform ios --profile production
```
- **Nota**: Você precisa de uma conta Apple Developer ($99/ano)

## 📤 Passo 6: Publicação nas Lojas

### 6.1 Google Play Store (Android)

1. **Criar conta de desenvolvedor**
   - Acesse: https://play.google.com/console/
   - Taxa única: $25

2. **Preparar assets**
   - Ícone: 512x512px
   - Screenshots: várias resoluções
   - Descrição do app

3. **Upload do APK**
   - Use o APK gerado no Passo 4.4
   - Preencha todas as informações obrigatórias
   - Submeta para revisão

### 6.2 Apple App Store (iOS)

1. **Conta Apple Developer**
   - Necessária: $99/ano
   - Acesse: https://developer.apple.com/

2. **App Store Connect**
   - Upload do arquivo IPA gerado
   - Preencher metadados
   - Submeter para revisão

## 🔍 Passo 7: Teste Final

### 7.1 Instalação do APK
```bash
adb install app-release.apk
```
- **O que é**: Comando para instalar o APK no Android
- **Como obter**: Baixe o APK gerado no EAS

### 7.2 Teste completo
- Instale em diferentes dispositivos Android
- Teste todas as funcionalidades
- Verifique conexão com internet
- Confirme que as permissões funcionam

## ⚠️ Soluções para Problemas Comuns

### Erro de build
```bash
eas build:configure --clear-cache
eas build --platform android --clear-cache
```

### Erro de permissões
- Verifique se todas as permissões estão no `app.json`
- Teste em dispositivo real, não apenas emulador

### Erro de Supabase
- Confirme se as variáveis de ambiente estão corretas
- Verifique se o banco foi configurado corretamente

### App não instala
- Verifique se o Android aceita "fontes desconhecidas"
- Use `adb install -r app.apk` para forçar reinstalação

## 📞 Suporte

Se tiver problemas durante a instalação:

1. **Documentação oficial**: https://docs.expo.dev/
2. **Comunidade Expo**: https://forums.expo.dev/
3. **Supabase Docs**: https://supabase.com/docs

## ✅ Checklist Final

- [ ] Node.js instalado
- [ ] Projeto clonado e dependências instaladas
- [ ] Supabase configurado
- [ ] App testado localmente
- [ ] EAS configurado
- [ ] APK gerado com sucesso
- [ ] App testado em dispositivo real
- [ ] Pronto para publicação nas lojas

**Tempo estimado total**: 2-4 horas (dependendo da experiência com as ferramentas)

**Dificuldade**: Intermediária (requer familiaridade básica com linha de comando)