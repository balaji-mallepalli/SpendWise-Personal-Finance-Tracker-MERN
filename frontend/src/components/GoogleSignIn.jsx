import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useTheme } from '../context/ThemeContext';
import { Separator } from './ui/separator';

// Google's official button. Renders nothing until VITE_GOOGLE_CLIENT_ID is set.
// onCredential receives the Google ID token, which the backend verifies.
export default function GoogleSignIn({ onCredential, onError, text = 'signin_with', hint, divider, width = 250 }) {
  const { resolvedTheme } = useTheme();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) return null;

  return (
    <GoogleOAuthProvider clientId={clientId} onScriptLoadError={() => onError('Could not load Google sign-in')}>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      {/* A light color scheme stops browsers painting a white box behind the button in dark mode */}
      <div className="flex justify-center" style={{ colorScheme: 'light', minHeight: 40 }}>
        <GoogleLogin
          key={resolvedTheme}
          text={text}
          width={width}
          theme={resolvedTheme === 'dark' ? 'filled_black' : 'outline'}
          onSuccess={({ credential }) => onCredential(credential)}
          onError={() => onError('Google sign-in failed')}
        />
      </div>
      {divider && (
        <div className="flex items-center gap-2">
          <Separator className="flex-1" />
          <span className="text-sm text-muted-foreground whitespace-nowrap">{divider}</span>
          <Separator className="flex-1" />
        </div>
      )}
    </GoogleOAuthProvider>
  );
}
