import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

let sound: any = null;

export async function initAudio() {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
    // Load beep sound from assets. We'll generate a simple beep file later,
    // for now use a remote fallback or expect local file.
    const { sound: s } = await Audio.Sound.createAsync(
      require('../assets/sounds/beep.mp3'),
      { shouldPlay: false }
    );
    sound = s;
  } catch (e) {
    console.warn('Audio init failed, will use haptics fallback', e);
  }
}

export async function playBeep() {
  try {
    if (sound) {
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } else {
      await initAudio();
      if (sound) {
        await sound.setPositionAsync(0);
        await sound.playAsync();
      }
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (e) {
    // Fallback to haptics only
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
    console.warn('Beep failed', e);
  }
}

export async function cleanupAudio() {
  try {
    await sound?.unloadAsync();
  } catch {}
}
