import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useAuthStore } from '../store/authStore';

const DEMO_ACCOUNTS = [
  { label: 'Retail & POS', email: 'demo.business@myplus.com', icon: 'storefront-outline' },
  { label: 'Pharmacy POS', email: 'demo.pharma@myplus.com', icon: 'pill' },
  { label: 'Education', email: 'demo.education@myplus.com', icon: 'school-outline' },
  { label: 'Marketplace', email: 'demo.marketplace@myplus.com', icon: 'cart-outline' },
];

export const LoginScreen = () => {
  const [username, setUsername] = useState('demo.business@myplus.com');
  const [password, setPassword] = useState('Demo@2025!');
  const [showPassword, setShowPassword] = useState(false);

  const { login, enterDemoMode, isLoading, errorMessage } = useAuthStore();

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Required Fields', 'Please enter your username and password.');
      return;
    }

    const success = await login(username.trim(), password);
    if (!success) {
      const msg = useAuthStore.getState().errorMessage || 'Sign in failed. Check credentials or use Instant Demo.';
      Alert.alert('Sign In Notice', msg);
    }
  };

  const selectDemo = (email: string) => {
    setUsername(email);
    setPassword('Demo@2025!');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.innerContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <MaterialCommunityIcons name="layers-triple" size={26} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.brandTitle}>MaxTheService</Text>
              <Text style={styles.brandSubtitle}>One Platform. Every Business Need.</Text>
            </View>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            {errorMessage ? (
              <View style={styles.errorBanner}>
                <MaterialCommunityIcons name="alert-circle-outline" size={16} color={Colors.danger} />
                <Text style={styles.errorBannerText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Username Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Username / Work Email</Text>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="email-outline" size={16} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="user@business.com"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="lock-outline" size={16} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={16} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Action Buttons Row */}
            <View style={styles.buttonsRow}>
              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Text style={styles.loginButtonText}>Sign In</Text>
                    <MaterialCommunityIcons name="arrow-right" size={16} color="#FFFFFF" />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.exploreButton}
                onPress={() => enterDemoMode('Retail POS')}
              >
                <MaterialCommunityIcons name="rocket-launch" size={16} color="#FFFFFF" />
                <Text style={styles.exploreButtonText}>Explore Demo</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 1-Tap Demo Quick Fill Section */}
          <View style={styles.demoSection}>
            <Text style={styles.demoHeading}>Live Demo Accounts</Text>
            <View style={styles.demoGrid}>
              {DEMO_ACCOUNTS.map((demo) => (
                <TouchableOpacity
                  key={demo.email}
                  style={[styles.demoCard, username === demo.email && styles.demoCardActive]}
                  onPress={() => selectDemo(demo.email)}
                >
                  <MaterialCommunityIcons
                    name={demo.icon as any}
                    size={16}
                    color={username === demo.email ? Colors.primary : 'rgba(255,255,255,0.8)'}
                  />
                  <Text
                    style={[styles.demoLabel, username === demo.email && styles.demoLabelActive]}
                    numberOfLines={1}
                  >
                    {demo.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: 420,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  logoBadge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 11,
    color: Colors.danger,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 6,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 13,
    color: Colors.text,
  },
  eyeButton: {
    padding: 4,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  loginButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    height: 42,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  exploreButton: {
    flex: 1,
    backgroundColor: '#0F766E',
    height: 42,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  demoSection: {
    marginTop: 12,
  },
  demoHeading: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  demoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  demoCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  demoCardActive: {
    backgroundColor: '#FFFFFF',
    borderColor: Colors.primary,
  },
  demoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  demoLabelActive: {
    color: Colors.primary,
  },
});
