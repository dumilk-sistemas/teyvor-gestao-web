import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { router } from 'expo-router';

import { consumeFirstAccessInvitation } from '@/services/api';
import { theme, useThemeColors } from '@/constants/theme';


function readAndRemoveInvitationToken(): string {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return '';
  }

  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const token = params.get('token')?.trim() || '';
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  return token;
}


export default function FirstAccess() {
  const [token, setToken] = useState('');
  const [tokenChecked, setTokenChecked] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const c = useThemeColors();
  const styles = useMemo(() => makeStyles(c), [c]);

  useEffect(() => {
    setToken(readAndRemoveInvitationToken());
    setTokenChecked(true);
  }, []);

  async function submit() {
    setError('');

    if (!token) {
      setError('Este link de primeiro acesso é inválido. Solicite um novo convite.');
      return;
    }
    if (password.length < 12) {
      setError('A senha deve ter pelo menos 12 caracteres.');
      return;
    }
    if (password !== confirmation) {
      setError('As senhas informadas não coincidem.');
      return;
    }

    setBusy(true);
    try {
      await consumeFirstAccessInvitation(token, password);
      setToken('');
      setPassword('');
      setConfirmation('');
      setCompleted(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Não foi possível concluir o primeiro acesso.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.root}
    >
      <View style={styles.brand}>
        <Text style={styles.brandText}>TEYVOR</Text>
        <Text style={styles.brandSub}>GESTÃO 360</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>
          {completed ? 'Primeiro acesso concluído' : 'Crie sua senha de acesso'}
        </Text>

        <Text style={styles.subtitle}>
          {completed
            ? 'Sua senha foi definida com segurança. Agora você já pode entrar na Gestão 360.'
            : 'Defina uma senha exclusiva para acessar a gestão da sua empresa.'}
        </Text>

        {completed ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/login')}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>Ir para o login</Text>
          </Pressable>
        ) : (
          <>
            <Text style={styles.label}>Nova senha</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              style={styles.input}
              placeholder="Mínimo de 12 caracteres"
              placeholderTextColor={theme.colors.muted}
              selectionColor={c.gold}
            />

            <Text style={styles.label}>Confirme a nova senha</Text>
            <TextInput
              value={confirmation}
              onChangeText={setConfirmation}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              style={styles.input}
              placeholder="Digite a senha novamente"
              placeholderTextColor={theme.colors.muted}
              selectionColor={c.gold}
              onSubmitEditing={submit}
            />

            {tokenChecked && !token && !error ? (
              <Text style={styles.error}>
                Este link de primeiro acesso é inválido. Solicite um novo convite.
              </Text>
            ) : null}

            {!!error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              accessibilityRole="button"
              onPress={submit}
              disabled={busy || !token}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.pressed,
                (busy || !token) && styles.disabled
              ]}
            >
              <Text style={styles.buttonText}>
                {busy ? 'Salvando...' : 'Definir senha'}
              </Text>
            </Pressable>
          </>
        )}

        {!completed ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/login')}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>Voltar para o login</Text>
          </Pressable>
        ) : null}

        <Text style={styles.security}>
          Sua senha e seu convite não são exibidos nem armazenados neste dispositivo.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}


const makeStyles = (c: ReturnType<typeof useThemeColors>) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.bg,
    justifyContent: 'center',
    padding: 24
  },
  brand: {
    alignItems: 'center',
    marginBottom: 24
  },
  brandText: {
    fontSize: 34,
    letterSpacing: 5,
    fontWeight: '900',
    color: theme.colors.black
  },
  brandSub: {
    marginTop: 6,
    fontSize: 11,
    letterSpacing: 2,
    color: c.gold,
    fontWeight: '800'
  },
  card: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 22,
    color: theme.colors.muted
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
    color: theme.colors.text
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    height: 50,
    paddingHorizontal: 14,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    color: '#171717',
    fontSize: 15
  },
  button: {
    height: 52,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.black,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800'
  },
  secondaryButton: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8
  },
  secondaryButtonText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700'
  },
  pressed: {
    opacity: 0.85
  },
  disabled: {
    opacity: 0.5
  },
  error: {
    color: theme.colors.danger,
    marginBottom: 12,
    fontSize: 13,
    fontWeight: '600'
  },
  security: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 11,
    color: theme.colors.muted
  }
});
