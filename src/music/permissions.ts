import {PermissionsAndroid, Platform} from 'react-native';

export async function requestMusicPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  // Android 13 (API 33) and above
  if (Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
      {
        title: 'Music Access Permission',
        message: 'This app needs access to your music files',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }

  // Older Android versions
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
    {
      title: 'Storage Permission',
      message: 'This app needs access to your storage to find music files',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );

  return granted === PermissionsAndroid.RESULTS.GRANTED;
}
