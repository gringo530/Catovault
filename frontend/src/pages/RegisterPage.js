import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Music, Lock, Mail, User, AlertCircle, Briefcase } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'artist',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register(formData.email, formData.password, formData.name, formData.role);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1614535428216-41a2e395ef88?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTV8MHwxfHNlYXJjaHw0fHxtdXNpYyUyMHJlY29yZGluZyUyMHN0dWRpbyUyMGRhcmslMjBuZW9uJTIwcmVkfGVufDB8fHx8MTc3MzUwMTU1OHww&ixlib=rb-4.1.0&q=85')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="relative z-10 flex flex-col justify-end p-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-[#E63946] rounded-sm flex items-center justify-center">
              <Music className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold uppercase tracking-tight text-white" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Artist Catalog Vault
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
            Join The <span className="text-[#E63946]">Vault</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-md">
            Create your account and start organizing your music catalog today.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#0a0a0a]">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 justify-center mb-8">
            <div className="w-10 h-10 bg-[#E63946] rounded-sm flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Artist Catalog Vault
            </span>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold uppercase tracking-tight mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Create Account
            </h2>
            <p className="text-zinc-500">Start securing your music catalog</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-900/20 border border-red-900/50 rounded-sm text-red-400" data-testid="register-error">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-zinc-400 uppercase text-xs tracking-wider">
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                  data-testid="register-name-input"
                  className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] rounded-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-400 uppercase text-xs tracking-wider">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  data-testid="register-email-input"
                  className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] rounded-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-zinc-400 uppercase text-xs tracking-wider">
                Role
              </Label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600 z-10 pointer-events-none" />
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger 
                    data-testid="register-role-select"
                    className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] rounded-sm"
                  >
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="artist" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">Artist</SelectItem>
                    <SelectItem value="manager" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">Manager</SelectItem>
                    <SelectItem value="label" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">Label</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-zinc-400 uppercase text-xs tracking-wider">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  required
                  data-testid="register-password-input"
                  className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] rounded-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-zinc-400 uppercase text-xs tracking-wider">
                Confirm Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  data-testid="register-confirm-password-input"
                  className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] rounded-sm"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              data-testid="register-submit-button"
              className="w-full h-12 bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm transition-all duration-200 hover:shadow-[0_0_25px_rgba(230,57,70,0.5)]"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </span>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <p className="text-center text-zinc-500">
            Already have an account?{' '}
            <Link
              to="/login"
              data-testid="login-link"
              className="text-[#E63946] hover:text-red-400 font-medium transition-colors"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
