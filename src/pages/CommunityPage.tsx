/*
 * Challenges & Community (route: /app/community)
 * Drop this file into src/pages/CommunityPage.tsx.
 * Progress, points and rankings are all derived from records in the store.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { POINT_RULE_EXPLANATIONS } from '@/lib/rules';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const CARD = 'rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm hover:border-[#0B3D2E]/30 transition-all';

function ProgressBar({ percent, color = '#0B3D2E' }: { percent: number; color?: string }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-[#0B3D2E]/10">
      <motion.div
        animate={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ background: color }}
      />
    </div>
  );
}

export function CommunityPage() {
  const {
    state,
    activeChallenges,
    rankedBlocks,
    rankedResidents,
    communityProgress,
    joinChallenge,
    completeChallengeStep,
  } = useGreenBlockStore();

  const blockName = (id: string) => state.blocks.find((b) => b.id === id)?.name ?? id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h1 className="text-2xl font-bold text-[#0B3D2E]">Challenges and community</h1>
        <p className="text-sm text-[#0B3D2E]/70">
          Join a challenge, earn points and help your neighbourhood reach its shared goal.
        </p>
      </motion.div>

      {/* Shared goal */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl bg-gradient-to-br from-[#0B3D2E] to-[#134E3A] p-5 text-white shadow-lg"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#B6FF3B]">Neighbourhood goal</h2>
            <p className="text-sm text-white/80">
              Together we have earned {communityProgress.totalPoints.toLocaleString()} of{' '}
              {communityProgress.goalPoints.toLocaleString()} points.
            </p>
          </div>
          <div className="text-3xl font-extrabold text-[#B6FF3B]">{communityProgress.percent}%</div>
        </div>
        <div className="mt-3">
          <ProgressBar percent={communityProgress.percent} color="#B6FF3B" />
        </div>
      </motion.div>

      {/* Challenges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence>
          {activeChallenges.map((c) => {
            const percent = Math.round((c.progress / Math.max(1, c.target)) * 100);
            const automatic = Boolean(c.autoTrigger);
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className={`${CARD} flex flex-col hover:shadow-md hover:-translate-y-1`}
              >
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base font-bold text-[#0B3D2E]">{c.title}</CardTitle>
                  {c.completed ? (
                    <span className="rounded-full bg-[#B6FF3B] px-2.5 py-0.5 text-xs font-semibold text-[#0B3D2E] shadow-sm">Completed</span>
                  ) : c.joined ? (
                    <span className="rounded-full bg-[#06B6D4]/20 px-2.5 py-0.5 text-xs font-semibold text-[#0B3D2E] shadow-sm">Joined</span>
                  ) : null}
                </div>
                <CardDescription className="mt-1 text-sm text-[#0B3D2E]/80">
                  {c.description}
                </CardDescription>
                <CardContent className="mt-2 rounded-xl bg-[#F6FBF4] p-2.5 text-xs text-[#0B3D2E]">
                  How it counts: {c.ruleDescription}
                </CardContent>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs font-medium text-[#0B3D2E]">
                    <span>
                      {c.progress} of {c.target} {c.unitLabel}
                    </span>
                    <span>+{c.rewardPoints} pts</span>
                  </div>
                  <ProgressBar percent={percent} color={c.completed ? '#1F8A5B' : '#0B3D2E'} />
                </div>

                <div className="mt-4 flex-1" />
                {!c.joined ? (
                  <Button variant="accent" className="w-full" onClick={() => joinChallenge(c.id)}>
                    Join challenge
                  </Button>
                ) : c.completed ? (
                  <p className="text-sm font-medium text-[#1F8A5B]">Well done! Points added.</p>
                ) : automatic ? (
                  <p className="text-sm text-[#0B3D2E]/70">Counts automatically from your reports and readings.</p>
                ) : (
                  <Button variant="outline" className="w-full" onClick={() => completeChallengeStep(c.id)}>
                    Log a step
                  </Button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Rankings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid gap-4 lg:grid-cols-2"
      >
        <Card className="hover:shadow-md hover:-translate-y-1 transition-all">
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">Block rankings</CardTitle>
          </CardHeader>
          <CardContent className="mt-3">
            <ol className="space-y-2">
              {rankedBlocks.map((b) => (
                <motion.li
                  key={b.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between rounded-xl bg-[#F6FBF4] px-4 py-2.5 hover:bg-[#0B3D2E]/20 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B3D2E] text-sm font-bold text-[#B6FF3B]">
                      {b.rank}
                    </span>
                    <span className="font-medium text-[#0B3D2E]">{b.name}</span>
                  </span>
                  <span className="text-sm font-semibold text-[#0B3D2E]">{b.totalPoints} pts</span>
                </motion.li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md hover:-translate-y-1 transition-all">
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">Top residents</CardTitle>
          </CardHeader>
          <CardContent className="mt-3">
            <ol className="space-y-2">
              {rankedResidents.map((r) => {
                const isYou = r.id === state.activeResidentId;
                return (
                  <motion.li
                    key={r.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 hover:bg-[#0B3D2E]/20 transition-colors ${
                      isYou ? 'border-2 border-[#B6FF3B] bg-[#B6FF3B]/20' : 'bg-[#F6FBF4]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B3D2E] text-sm font-bold text-[#B6FF3B]">
                        {r.rank}
                      </span>
                      <span>
                        <span className="font-medium text-[#0B3D2E]">{r.name}</span>
                        {isYou && <span className="ml-2 text-xs font-semibold text-[#0B3D2E]">(you)</span>}
                        <span className="block text-xs text-[#0B3D2E]/70">{blockName(r.blockId)}</span>
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-[#0B3D2E]">{r.totalPoints} pts</span>
                  </motion.li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </motion.div>

      {/* Rules */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className=""
      >
        <Card className="hover:shadow-md hover:-translate-y-1 transition-all">
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">How points and ranks work</CardTitle>
          </CardHeader>
          <CardContent className="mt-3">
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#0B3D2E]">
              {POINT_RULE_EXPLANATIONS.map((rule) => (
                <motion.li
                  key={rule}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {rule}
                </motion.li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default CommunityPage;
