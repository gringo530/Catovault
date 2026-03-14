import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  User,
  Mail,
  Briefcase,
  Calendar,
  Save,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    role: user?.role || 'artist',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8 animate-fade-in" data-testid="profile-page">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
            Profile Settings
          </h1>
          <p className="text-zinc-500 mt-1">Manage your account settings</p>
        </div>

        {/* Profile Card */}
        <Card className="bg-[#121212] border-zinc-800 rounded-sm">
          <CardHeader className="border-b border-zinc-800">
            <CardTitle className="text-lg font-bold uppercase tracking-tight flex items-center gap-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
              <User className="w-5 h-5 text-zinc-500" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-zinc-800 rounded-sm flex items-center justify-center">
                  <User className="w-10 h-10 text-zinc-500" />
                </div>
                <div>
                  <p className="text-lg font-bold text-white">{user?.name}</p>
                  <p className="text-sm text-zinc-500 capitalize">{user?.role}</p>
                </div>
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-2">
                <Label className="text-zinc-400 uppercase text-xs tracking-wider flex items-center gap-2">
                  <Mail className="w-3 h-3" />
                  Email Address
                </Label>
                <Input
                  value={user?.email || ''}
                  disabled
                  className="h-11 bg-zinc-900/30 border-zinc-800 text-zinc-500 rounded-sm cursor-not-allowed"
                />
                <p className="text-xs text-zinc-600">Email cannot be changed</p>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-zinc-400 uppercase text-xs tracking-wider flex items-center gap-2">
                  <User className="w-3 h-3" />
                  Display Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  data-testid="profile-name-input"
                  className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                />
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label className="text-zinc-400 uppercase text-xs tracking-wider flex items-center gap-2">
                  <Briefcase className="w-3 h-3" />
                  Role
                </Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value }))}
                >
                  <SelectTrigger className="h-11 bg-zinc-900/50 border-zinc-800 rounded-sm" data-testid="profile-role-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="artist" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">Artist</SelectItem>
                    <SelectItem value="manager" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">Manager</SelectItem>
                    <SelectItem value="label" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">Label</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Member Since */}
              <div className="space-y-2">
                <Label className="text-zinc-400 uppercase text-xs tracking-wider flex items-center gap-2">
                  <Calendar className="w-3 h-3" />
                  Member Since
                </Label>
                <Input
                  value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                  disabled
                  className="h-11 bg-zinc-900/30 border-zinc-800 text-zinc-500 rounded-sm cursor-not-allowed"
                />
              </div>

              {/* Submit */}
              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={saving}
                  data-testid="profile-save-button"
                  className="bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="w-4 h-4" />
                      Save Changes
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
