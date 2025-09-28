import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

export const pickImageFromGallery = async (multiple: boolean) => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (status !== 'granted') {
    Alert.alert('Access Denied', 'Access to the Media Library is required to select an image.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Open Settings',
        onPress: () => Linking.openSettings(),
      },
    ]);
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.All,
    aspect: [4, 3],
    quality: 1,
    allowsMultipleSelection: multiple,
  });

  if (!result.canceled) {
    return result.assets.map((file) => {
      return {
        name: file.fileName,
        size: file.fileSize,
        mimeType: file.mimeType,
        uri: file.uri,
        width: file.width,
        height: file.height,
      };
    });
  }
  return null;
};

export const takeImageWithCamera = async (multiple: boolean) => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();

  if (status !== 'granted') {
    Alert.alert('Access Denied', 'Camera access is required to take photos.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Open Settings',
        onPress: () => Linking.openSettings(),
      },
    ]);
    return;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.All,
    aspect: [4, 3],
    quality: 1,
    allowsMultipleSelection: multiple,
  });

  if (!result.canceled) {
    return result.assets.map((file) => {
      return {
        name: file.fileName,
        size: file.fileSize,
        mimeType: file.mimeType,
        uri: file.uri,
        width: file.width,
        height: file.height,
      };
    });
  }
  return null;
};
