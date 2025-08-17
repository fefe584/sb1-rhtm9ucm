import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, MapPin, User, Mail, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface LoginScreenProps {
  onLogin: () => void;
}

type FormMode = 'login' | 'register' | 'forgot';

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<FormMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');


  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      showMessage('Veuillez remplir tous les champs', 'error');
      return;
    }
    
    setLoading(true);

    try {
      await login(email, password, rememberMe);
      
      setLoading(false);
      showMessage('Connexion réussie !', 'success');
      setTimeout(() => onLogin(), 1000);
    } catch (error) {
      setLoading(false);
      showMessage(error instanceof Error ? error.message : 'Erreur de connexion', 'error');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      showMessage('Les mots de passe ne correspondent pas', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage('Le mot de passe doit contenir au moins 6 caractères', 'error');
      return;
    }

    if (!name.trim() || !email.trim() || !password.trim()) {
      showMessage('Veuillez remplir tous les champs', 'error');
      return;
    }
    
    setLoading(true);

      await register(name, email, password);
      
      setLoading(false);
      showMessage('Inscription réussie ! Vous pouvez maintenant vous connecter.', 'success');
      
      // Revenir au mode connexion après inscription
      setTimeout(() => {
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setName('');
      }, 2000);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulation d'envoi d'email de récupération
    await new Promise(resolve => setTimeout(resolve, 2000));

    setLoading(false);
    showMessage('Email de récupération envoyé ! Vérifiez votre boîte mail.', 'success');
    
    // Revenir au mode connexion après envoi
    setTimeout(() => {
      setMode('login');
    }, 3000);
  };

  const resetForm = () => {
    setPassword('');
    setConfirmPassword('');
    setName('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-yellow-300 to-yellow-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="relative mb-6">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl mx-auto p-3">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <rect x="47" y="10" width="6" height="80" fill="#B8860B" rx="3"/>
                <path d="M20 25 L45 25 L50 30 L45 35 L20 35 L15 30 Z" fill="#2F4F4F"/>
                <path d="M55 20 L80 20 L85 25 L80 30 L55 30 L50 25 Z" fill="#4682B4"/>
                <path d="M55 40 L85 40 L90 45 L85 50 L55 50 L50 45 Z" fill="#FFD700"/>
              </svg>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            {mode === 'login' && 'Connexion'}
            {mode === 'register' && 'Inscription'}
            {mode === 'forgot' && 'Mot de passe oublié'}
          </h2>
          <p className="text-white">
            {mode === 'login' && 'Votre plein air commence ici'}
            {mode === 'register' && 'Créez votre compte'}
            {mode === 'forgot' && 'Récupérez votre accès'}
          </p>
        </div>

        <form 
          onSubmit={mode === 'login' ? handleLogin : mode === 'register' ? handleRegister : handleForgotPassword}
          className="bg-white rounded-2xl shadow-2xl p-8"
        >
          {/* Messages */}
          {message && (
            <div className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              messageType === 'success' 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-red-100 text-red-700 border border-red-200'
            }`}>
              {message}
            </div>
          )}

          {/* Bouton retour pour forgot password */}
          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => { setMode('login'); resetForm(); }}
              className="flex items-center text-gray-600 hover:text-gray-800 mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à la connexion
            </button>
          )}

          {/* Champ Nom (inscription uniquement) */}
          {mode === 'register' && (
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-3">
                Nom complet
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                  placeholder="Votre nom complet"
                  required
                />
              </div>
            </div>
          )}

          {/* Champ Email */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-3">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                placeholder="votre@email.com"
                required
              />
            </div>
          </div>

          {/* Champs mot de passe (pas pour forgot) */}
          {mode !== 'forgot' && (
            <>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-3">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Confirmation mot de passe (inscription uniquement) */}
              {mode === 'register' && (
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-3">
                    Confirmer le mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Options pour la connexion */}
          {mode === 'login' && (
            <div className="flex items-center justify-between mb-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                />
                <span className="ml-2 text-sm text-gray-600">Se souvenir de moi</span>
              </label>
              <button
                type="button"
                onClick={() => { setMode('forgot'); resetForm(); }}
                className="text-sm text-yellow-700 hover:text-yellow-800 font-medium"
              >
                Mot de passe oublié ?
              </button>
            </div>
          )}

          {/* Bouton principal */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-500 text-white py-3 rounded-xl font-medium hover:bg-yellow-600 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                {mode === 'login' && 'Connexion...'}
                {mode === 'register' && 'Inscription...'}
                {mode === 'forgot' && 'Envoi...'}
              </div>
            ) : (
              <>
                {mode === 'login' && 'Se connecter'}
                {mode === 'register' && 'S\'inscrire'}
                {mode === 'forgot' && 'Envoyer le lien'}
              </>
            )}
          </button>

          {/* Liens de navigation */}
          {mode === 'login' && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Pas encore de compte ?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); resetForm(); }}
                  className="text-yellow-700 hover:text-yellow-800 font-medium"
                >
                  S'inscrire
                </button>
              </p>
            </div>
          )}

          {mode === 'register' && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Déjà un compte ?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); resetForm(); }}
                  className="text-yellow-700 hover:text-yellow-800 font-medium"
                >
                  Se connecter
                </button>
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;