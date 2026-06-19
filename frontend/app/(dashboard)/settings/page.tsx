'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { User, Building2, Shield, Bell, Palette, Key, Loader2, Save } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { authApi } from '@/lib/queries';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from 'next-themes';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [setup2FAData, setSetup2FAData] = useState<{ qrCode: string; secret: string } | null>(null);
  const [twoFAToken, setTwoFAToken] = useState('');

  const profileForm = useForm({ defaultValues: { name: user?.name || '', phone: '' } });

  const profileMutation = useMutation({
    mutationFn: (data: { name: string; phone: string }) => authApi.updateProfile(data),
    onSuccess: (r) => { updateUser(r.data.data); toast.success('Profile updated'); },
    onError: () => toast.error('Update failed'),
  });

  const setup2FAMutation = useMutation({
    mutationFn: () => authApi.setup2FA(),
    onSuccess: (r) => setSetup2FAData(r.data.data),
    onError: () => toast.error('2FA setup failed'),
  });

  const verify2FAMutation = useMutation({
    mutationFn: () => authApi.verify2FA(twoFAToken),
    onSuccess: () => { toast.success('2FA enabled!'); setSetup2FAData(null); updateUser({ twoFactorEnabled: true }); },
    onError: () => toast.error('Invalid code'),
  });

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-3xl mx-auto">
        <Tabs defaultValue="profile">
          <TabsList className="grid grid-cols-3 w-full mb-6">
            <TabsTrigger value="profile" className="gap-1.5"><User className="w-3.5 h-3.5" /> Profile</TabsTrigger>
            <TabsTrigger value="security" className="gap-1.5"><Shield className="w-3.5 h-3.5" /> Security</TabsTrigger>
            <TabsTrigger value="appearance" className="gap-1.5"><Palette className="w-3.5 h-3.5" /> Appearance</TabsTrigger>
          </TabsList>

          {/* Profile */}
          <TabsContent value="profile">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base">Profile Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={profileForm.handleSubmit(d => profileMutation.mutate(d))} className="space-y-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 capitalize">{user?.role?.replace('_',' ')}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Full Name</Label>
                      <Input {...profileForm.register('name')} className="h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Phone</Label>
                      <Input {...profileForm.register('phone')} placeholder="+1 555-0000" className="h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Email</Label>
                      <Input value={user?.email || ''} disabled className="h-9 bg-muted/50" />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button type="submit" size="sm" disabled={profileMutation.isPending}>
                      {profileMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Save Changes
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="space-y-4">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Key className="w-4 h-4" /> Two-Factor Authentication</CardTitle>
                <CardDescription>Add an extra layer of security to your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {user?.twoFactorEnabled ? (
                  <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
                    <Shield className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">2FA is enabled</p>
                      <p className="text-xs text-muted-foreground">Your account is protected with 2FA</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {!setup2FAData ? (
                      <Button variant="outline" onClick={() => setup2FAMutation.mutate()} disabled={setup2FAMutation.isPending}>
                        {setup2FAMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                        Enable 2FA
                      </Button>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex flex-col items-center gap-3 p-4 bg-muted/40 rounded-lg">
                          <p className="text-sm text-center text-muted-foreground">Scan this QR code with your authenticator app</p>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={setup2FAData.qrCode} alt="QR Code" className="w-40 h-40 rounded-lg" />
                          <p className="text-xs font-mono bg-muted px-3 py-1 rounded">{setup2FAData.secret}</p>
                        </div>
                        <div className="flex gap-2">
                          <Input placeholder="Enter 6-digit code" value={twoFAToken} onChange={e => setTwoFAToken(e.target.value)} maxLength={6} className="h-9" />
                          <Button onClick={() => verify2FAMutation.mutate()} disabled={verify2FAMutation.isPending || twoFAToken.length !== 6}>
                            {verify2FAMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            Verify
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance */}
          <TabsContent value="appearance">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Palette className="w-4 h-4" /> Appearance</CardTitle>
                <CardDescription>Customize your interface</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Label className="text-xs">Theme</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'light', label: 'Light', icon: '☀️' },
                      { value: 'dark', label: 'Dark', icon: '🌙' },
                      { value: 'system', label: 'System', icon: '💻' },
                    ].map(t => (
                      <button
                        key={t.value}
                        onClick={() => setTheme(t.value)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${theme === t.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                      >
                        <span className="text-2xl">{t.icon}</span>
                        <span className="text-xs font-medium">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
