import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ShieldCheck, ArrowRight, Leaf } from 'lucide-react';
import { Input } from '@/components/ui/input';

export function LoginPage() {
  const navigate = useNavigate();
  const { setRole } = useGreenBlockStore();
  const [step, setStep] = useState<'select' | 'credentials'>('select');
  const [selectedRole, setSelectedRole] = useState<'resident' | 'staff' | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRoleSelect = (role: 'resident' | 'staff') => {
    setSelectedRole(role);
    setStep('credentials');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'resident' && username === 'tjs.shrma' && password === 'greenblock@35') {
      setRole('resident');
      navigate('/app');
    } else if (selectedRole === 'staff' && username === 'worker' && password === 'worker@35') {
      setRole('staff');
      navigate('/app');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6FBF4]">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl border border-[#0B3D2E]/10 p-8">
        <AnimatePresence mode="wait">
          {step === 'select' ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col items-center gap-1 mb-1">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B3D2E] to-[#134E3A] text-[#B6FF3B] shadow-lg">
                  <Leaf className="h-5 w-5" />
                </span>
                <h2 className="text-2xl font-bold text-[#0B3D2E] tracking-tight">Welcome to GreenBlock</h2>
              </div>
              <p className="text-sm text-[#0B3D2E]/70 text-center mb-8">Choose how you'd like to log in</p>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('resident')}
                  className="w-full flex items-center gap-4 p-5 rounded-2xl border border-[#0B3D2E]/20 bg-[#F6FBF4]/50 hover:border-[#0B3D2E]/40 hover:bg-[#F6FBF4] transition-all duration-300 group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B3D2E] text-[#B6FF3B] shadow-sm group-hover:scale-110 transition-transform">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-[#0B3D2E]">Resident</div>
                    <div className="text-sm text-[#0B3D2E]/70">Track your usage, report waste, join challenges</div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#0B3D2E]/40 group-hover:text-[#0B3D2E] ml-auto transition-colors" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSelect('staff')}
                  className="w-full flex items-center gap-4 p-5 rounded-2xl border border-[#0B3D2E]/20 bg-[#F6FBF4]/50 hover:border-[#0B3D2E]/40 hover:bg-[#F6FBF4] transition-all duration-300 group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B6FF3B] text-[#0B3D2E] shadow-sm group-hover:scale-110 transition-transform">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-[#0B3D2E]">Worker / Staff</div>
                    <div className="text-sm text-[#0B3D2E]/70">Manage waste pickups, correct usage data</div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#0B3D2E]/40 group-hover:text-[#0B3D2E] ml-auto transition-colors" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="credentials"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <button
                type="button"
                onClick={() => { setStep('select'); setError(''); setUsername(''); setPassword(''); }}
                className="text-sm font-medium text-[#0B3D2E]/70 hover:text-[#0B3D2E] mb-6 flex items-center gap-1 transition-colors"
              >
                ← Back
              </button>
              <h2 className="text-2xl font-bold text-[#0B3D2E] text-center mb-6 tracking-tight">
                {selectedRole === 'resident' ? 'Resident Login' : 'Worker Login'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#0B3D2E] mb-1">Username</label>
                  <Input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0B3D2E] mb-1">Password</label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-red-50 p-3 text-sm text-red-700 shadow-sm"
                  >
                    {error}
                  </motion.div>
                )}
                <button
                  type="submit"
                  className="w-full bg-[#0B3D2E] text-[#B6FF3B] font-semibold py-3 rounded-xl hover:bg-[#0f5a43] transition-all duration-200 active:scale-[0.98] shadow-sm"
                >
                  Login
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default LoginPage;
