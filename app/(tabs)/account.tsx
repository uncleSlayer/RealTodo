import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const HERO_IMAGE = 'https://loremflickr.com/800/800/flower';

export default function AccountScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const { width } = useWindowDimensions();

  const buttonBorder = colorScheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(17,24,28,0.10)';
  const buttonBackground = colorScheme === 'dark' ? '#1f2123' : '#ffffff';
  const buttonText = colorScheme === 'dark' ? '#ffffff' : '#11181C';
  const shadowColor = colorScheme === 'dark' ? '#000' : '#0a7ea4';

  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = () => {
    setSubmitting(true);
    setTimeout(() => setSubmitting(false), 600);
  };

  const heroSize = Math.min(width - 80, 280);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <View
          style={[
            styles.heroWrapper,
            {
              width: heroSize,
              height: heroSize,
              shadowColor,
            },
          ]}>
          <Image
            source={{ uri: HERO_IMAGE }}
            style={styles.hero}
            contentFit="cover"
            transition={400}
          />
          <View style={styles.heroOverlay} />
        </View>

        <View style={styles.copy}>
          <ThemedText type="title" style={styles.title}>
            Welcome
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: palette.icon }]}>
            Sign in to sync your tasks across every device.
          </ThemedText>
        </View>

        <Pressable
          onPress={handleGoogleSignIn}
          disabled={submitting}
          style={({ pressed }) => [
            styles.googleButton,
            {
              backgroundColor: buttonBackground,
              borderColor: buttonBorder,
              opacity: submitting ? 0.6 : pressed ? 0.85 : 1,
              shadowColor,
            },
          ]}>
          <View style={styles.googleIcon}>
            <ThemedText style={styles.googleIconText}>G</ThemedText>
          </View>
          <ThemedText style={[styles.googleLabel, { color: buttonText }]}>
            {submitting ? 'Signing in…' : 'Continue with Google'}
          </ThemedText>
        </Pressable>

        <ThemedText style={[styles.fineprint, { color: palette.icon }]}>
          By continuing you agree to our Terms & Privacy Policy.
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 28,
  },
  heroWrapper: {
    borderRadius: 28,
    overflow: 'hidden',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  hero: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  copy: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    width: '100%',
    maxWidth: 360,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  googleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
  },
  googleIconText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  googleLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  fineprint: {
    textAlign: 'center',
    fontSize: 12,
    maxWidth: 280,
    marginTop: 4,
  },
});
