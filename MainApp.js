import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, Image, Dimensions, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const { width } = Dimensions.get('window');

const GALLERY_ICON = require('./assets/icons/gallery.png');
const ADD_ICON = require('./assets/icons/add.png');
const HEART_ICON_EMPTY = require('./assets/icons/heart_empty.png');
const HEART_ICON_FILLED = require('./assets/icons/heart_filled.png');
const THUMB_ICON = require('./assets/icons/thumb_empty.png');
const THUMB_FILLED_ICON = require('./assets/icons/thumb_filled.png');
const BACK_ICON = require('./assets/icons/back_arrow.png');

const initialMockData = [
  { id: '1', liked: false, thumb: false, image: null },
  { id: '2', liked: false, thumb: false, image: null },
  { id: '3', liked: false, thumb: false, image: null },
];

const filters = [
  { name: 'Ghibli', key: 'ghibli' },
  { name: 'Pixel Art', key: 'pixelart' },
  { name: 'Bobbie Goods', key: 'bobbiegoods' },
  { name: 'Cyberpunk', key: 'cyberpunk' },
  { name: 'Pistache', key: 'pistache' },
  { name: 'Vintage', key: 'vintage' },
  { name: 'P&B', key: 'blackandwhite' },
];

export default function MainApp() {
  const [currentScreen, setCurrentScreen] = useState('Home');
  const [photoUri, setPhotoUri] = useState(null);
  const [processedPhotoUri, setProcessedPhotoUri] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [posts, setPosts] = useState(initialMockData);
  const [isLoading, setIsLoading] = useState(false);

  // --- Funções da Tela de Escolha ---
  async function openAlbum() {
    const options = { mediaType: 'photo', quality: 1 };
    const response = await launchImageLibrary(options);
    if (!response.didCancel && !response.error && response.assets && response.assets.length > 0) {
      setPhotoUri(response.assets[0].uri);
      setProcessedPhotoUri(null); // Reseta a imagem processada
      setSelectedFilter(null); // Reseta o filtro selecionado
      setCurrentScreen('Effects');
    }
  }

  async function openCamera() {
    const options = { mediaType: 'photo', quality: 1 };
    const response = await launchCamera(options);
    if (!response.didCancel && !response.error && response.assets && response.assets.length > 0) {
      setPhotoUri(response.assets[0].uri);
      setProcessedPhotoUri(null);
      setSelectedFilter(null);
      setCurrentScreen('Effects');
    }
  }

  // --- Funções da Tela de Efeitos ---
  async function handleFilterSelection(filterKey) {
    if (isLoading) return;

    setSelectedFilter(filterKey);
    setIsLoading(true);
    setProcessedPhotoUri(null);

    const formData = new FormData();
    try {
      const photoResponse = await fetch(photoUri);
      const blob = await photoResponse.blob();

      formData.append('imagem', blob, 'photo.jpg');
      formData.append('tema', filterKey);

      const response = await fetch('https://api-mural.onrender.com/api/editar-imagem', {
        method: 'POST',
        body: formData,
        headers: {},
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro na API: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      
      if (result.novaImagemUrl) {
        setProcessedPhotoUri(result.novaImagemUrl);
      } else {
        throw new Error('A resposta da API não contém a URL da imagem.');
      }

    } catch (error) {
      console.error('Erro ao aplicar o filtro:', error);
      Alert.alert('Erro', `Não foi possível aplicar o filtro. Tente novamente. Erro: ${error.message}`);
      setProcessedPhotoUri(null);
    } finally {
      setIsLoading(false);
    }
  }

  const handlePost = () => {
    if (!processedPhotoUri) {
      Alert.alert("Aviso", "Por favor, aplique um filtro antes de postar.");
      return;
    }

    const newPost = {
      id: String(Date.now()),
      liked: false,
      thumb: false,
      image: { uri: processedPhotoUri },
    };
    
    setPosts(prevPosts => [newPost, ...prevPosts]);
    setPhotoUri(null);
    setProcessedPhotoUri(null);
    setSelectedFilter(null);
    setCurrentScreen('Home');
  };

  // --- Lógica dos Botões de Interação ---
  const toggleLike = (postId) => {
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, liked: !post.liked } : post
      )
    );
  };
  
  const toggleThumb = (postId) => {
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, thumb: !post.thumb } : post
      )
    );
  };

  // --- Renderização das Telas ---
  const renderHome = () => (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.postList}>
        {posts.map(item => (
          <View key={item.id} style={styles.postCard}>
            {item.image ? (
              <Image source={item.image} style={styles.postImage} />
            ) : (
              <View style={styles.postImagePlaceholder} />
            )}
            <View style={styles.postActions}>
              <TouchableOpacity onPress={() => toggleLike(item.id)}>
                <Image
                  source={item.liked ? HEART_ICON_FILLED : HEART_ICON_EMPTY}
                  style={styles.postIcon}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => toggleThumb(item.id)}>
                <Image
                  source={item.thumb ? THUMB_FILLED_ICON : THUMB_ICON}
                  style={styles.postIcon}
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );

  const renderImagePicker = () => (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerTitle}>Escolha ou tire uma foto</Text>
        <View style={styles.pickerButtonsContainer}>
          <TouchableOpacity style={styles.pickerButton} onPress={openAlbum}>
            <Text style={styles.pickerButtonText}>Abrir Álbum</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pickerButton} onPress={openCamera}>
            <Text style={styles.pickerButtonText}>Abrir Câmera</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );

  const renderEffects = () => (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.effectsHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => setCurrentScreen('ImagePicker')}>
          <Image source={BACK_ICON} style={styles.backArrow} />
        </TouchableOpacity>
      </View>

      <View style={styles.effectsBody}>
        <View style={styles.effectPhotoContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#382D4B" />
          ) : processedPhotoUri ? (
            <Image source={{ uri: processedPhotoUri }} style={styles.photo} />
          ) : photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder} />
          )}
        </View>
        
        <View style={styles.filtersContainer}>
          <ScrollView horizontal={true} contentContainerStyle={styles.filtersScrollView}>
            {filters.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.filterButton,
                  selectedFilter === item.key && styles.selectedFilter
                ]}
                onPress={() => handleFilterSelection(item.key)}
                disabled={isLoading}
              >
                <Text style={styles.filterText}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity style={styles.postButton} onPress={handlePost} disabled={isLoading || !processedPhotoUri}>
          <Text style={[styles.postButtonText, (isLoading || !processedPhotoUri) && styles.postButtonTextDisabled]}>
            {isLoading ? 'Processando...' : 'Postar'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  // --- Renderização Principal ---
  const renderContent = () => {
    switch (currentScreen) {
      case 'Home':
        return renderHome();
      case 'ImagePicker':
        return renderImagePicker();
      case 'Effects':
        return renderEffects();
      default:
        return renderHome();
    }
  };

  return (
    <View style={styles.mainContainer}>
      {renderContent()}
      <View style={styles.bottomMenu}>
        <TouchableOpacity style={styles.menuItem} onPress={() => setCurrentScreen('Home')}>
          <Image source={GALLERY_ICON} style={[styles.menuIcon, currentScreen === 'Home' && styles.activeIcon]} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => setCurrentScreen('ImagePicker')}>
          <Image source={ADD_ICON} style={styles.menuIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#98AFC7',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#98AFC7',
  },
  pickerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Estilos da Tela de Efeitos
  effectsHeader: {
    height: 80,
    justifyContent: 'center',
    paddingLeft: 20,
    backgroundColor: '#382D4B',
  },
  effectsBody: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
  },
  backButton: {},
  backArrow: {
    width: 30,
    height: 30,
    tintColor: '#D1E0EE',
  },
  effectPhotoContainer: {
    width: width * 0.9,
    aspectRatio: 1,
    backgroundColor: '#D1E0EE',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#D1E0EE',
    borderRadius: 20,
  },
  filtersContainer: {
    width: '100%',
    paddingLeft: 15,
    marginTop: 20,
  },
  filtersScrollView: {
    alignItems: 'center',
  },
  filterButton: {
    backgroundColor: '#382D4B',
    borderRadius: 15,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
  },
  selectedFilter: {
    borderWidth: 2,
    borderColor: '#D1E0EE',
  },
  filterText: {
    color: '#D1E0EE',
    fontSize: 14,
    fontWeight: 'bold',
  },
  postButton: {
    backgroundColor: '#D1E0EE',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 20,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 5,
  },
  postButtonText: {
    color: '#382D4B',
    fontSize: 18,
    fontWeight: 'bold',
  },
  postButtonTextDisabled: {
    color: '#a0a0a0',
  },

  // Estilos do menu inferior
  bottomMenu: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 70,
    backgroundColor: '#382D4B',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 10,
  },
  menuItem: {
    paddingHorizontal: 20,
  },
  menuIcon: {
    width: 40,
    height: 40,
    tintColor: '#D1E0EE',
  },
  activeIcon: {
    tintColor: '#fff',
  },

  // Estilos da Tela Home
  postList: {
    paddingTop: 20,
    paddingBottom: 100,
  },
  postCard: {
    width: width * 0.9,
    alignSelf: 'center',
    backgroundColor: '#D1E0EE',
    borderRadius: 20,
    marginBottom: 20,
    padding: 15,
  },
  postImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 15,
    marginBottom: 10,
  },
  postImagePlaceholder: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 15,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  postIcon: {
    width: 30,
    height: 30,
  },

  // Estilos da Tela de Escolha
  pickerTitle: {
    fontSize: 22,
    fontWeight: 'normal',
    color: '#382D4B',
    marginBottom: 40,
  },
  pickerButtonsContainer: {
    flexDirection: 'row',
    gap: 20,
  },
  pickerButton: {
    backgroundColor: '#382D4B',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  pickerButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});