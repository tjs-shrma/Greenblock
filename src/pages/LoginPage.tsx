import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ShieldCheck, ArrowRight } from 'lucide-react';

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
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-[#0B3D2E]/10">
        <AnimatePresence mode="wait">
          {step === 'select' ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-[#0B3D2E] text-center mb-2">Welcome to GreenBlock</h2>
              <p className="text-sm text-[#0B3D2E]/70 text-center mb-6">Choose how you'd like to log in</p>
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('resident')}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-[#0B3D2E]/20 hover:border-[#0B3D2E] hover:bg-[#F6FBF4] transition-all duration-300 group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B3D2E] text-[#B6FF3B]">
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
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-[#0B3D2E]/20 hover:border-[#0B3D2E] hover:bg-[#F6FBF4] transition-all duration-300 group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B6FF3B] text-[#0B3D2E]">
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
                className="text-sm text-[#0B3D2E]/70 hover:text-[#0B3D2E] mb-4 flex items-center gap-1"
              >
                ← Back
              </button>
              <h2 className="text-2xl font-bold text-[#0B3D2E] text-center mb-6">
                {selectedRole === 'resident' ? 'Resident Login' : 'Worker Login'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0B3D2E] mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2 border border-[#0B3D2E]/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B6FF3B]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0B3D2E] mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-[#0B3D2E]/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B6FF3B]"
                    required
                  />
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#0B3D2E] text-[#B6FF3B] font-semibold py-2 rounded-lg hover:opacity-90 transition-opacity"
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
