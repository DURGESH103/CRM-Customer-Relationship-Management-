'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Loader2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authApi } from '@/lib/queries';
import { useAuthStore } from '@/stores/authStore';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(8, 'Min 8 characters'),
  organizationName: z.string().min(2, 'Company name required'),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authApi.register(data);
      const body = res.data;
      setAuth(body.data.user, body.data.accessToken, body.data.refreshToken);
      toast.success('Account created! Welcome to SmartCRM AI');
      router.push('/dashboard');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold">SmartCRM AI</span>
        </div>
        <Card className="glass-card">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">Start for free</CardTitle>
            <CardDescription>Create your CRM workspace</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {[
                { id: 'name', label: 'Full Name', placeholder: 'John Smith', type: 'text' },
                { id: 'organizationName', label: 'Company Name', placeholder: 'Acme Corp', type: 'text' },
                { id: 'email', label: 'Work Email', placeholder: 'john@acme.com', type: 'email' },
                { id: 'password', label: 'Password', placeholder: '••••••••', type: 'password' },
              ].map(({ id, label, placeholder, type }) => (
                <div key={id} className="space-y-1">
                  <Label>{label}</Label>
                  <Input type={type} placeholder={placeholder} {...register(id as keyof FormData)} />
                  {errors[id as keyof FormData] && (
                    <p className="text-xs text-destructive">{errors[id as keyof FormData]?.message}</p>
                  )}
                </div>
              ))}
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Create Account
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{' '}
              <Link href="/login" className="text-primary hover:underline font-medium">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
