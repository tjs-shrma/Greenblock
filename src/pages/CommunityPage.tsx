/*
 * Challenges & Community (route: /app/community)
 * Drop this file into src/pages/CommunityPage.tsx.
 * Progress, points and rankings are all derived from records in the store.
 */

import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { POINT_RULE_EXPLANATIONS } from '@/lib/rules';

const CARD = 'rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm';

function ProgressBar({ percent, color = '#0B3D2E' }: { percent: number; color?: string }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-[#0B3D2E]/10">
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${Math.max(0, Math.min(100, percent))}%`, background: color }}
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B3D2E]">Challenges and community</h1>
        <p className="text-sm text-[#0B3D2E]/70">
          Join a challenge, earn points and help your neighbourhood reach its shared goal.
        </p>
      </div>

      {/* Shared goal */}
      <div className="rounded-2xl bg-[#0B3D2E] p-5 text-white shadow-sm">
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
      </div>

      {/* Challenges */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {activeChallenges.map((c) => {
          const percent = Math.round((c.progress / Math.max(1, c.target)) * 100);
          const automatic = Boolean(c.autoTrigger);
          return (
            <div key={c.id} className={`${CARD} flex flex-col`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-[#0B3D2E]">{c.title}</h3>
                {c.completed ? (
                  <span className="rounded-full bg-[#B6FF3B] px-2.5 py-0.5 text-xs font-semibold text-[#0B3D2E]">Completed</span>
                ) : c.joined ? (
                  <span className="rounded-full bg-[#06B6D4]/20 px-2.5 py-0.5 text-xs font-semibold text-[#0B3D2E]">Joined</span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-[#0B3D2E]/80">{c.description}</p>
              <p className="mt-2 rounded-xl bg-[#F6FBF4] p-2.5 text-xs text-[#0B3D2E]">
                How it counts: {c.ruleDescription}
              </p>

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
                <button
                  type="button"
                  onClick={() => joinChallenge(c.id)}
                  className="rounded-full bg-[#0B3D2E] px-4 py-2 text-sm font-semibold text-[#B6FF3B] hover:opacity-90"
                >
                  Join challenge
                </button>
              ) : c.completed ? (
                <p className="text-sm font-medium text-[#1F8A5B]">Well done! Points added.</p>
              ) : automatic ? (
                <p className="text-sm text-[#0B3D2E]/70">Counts automatically from your reports and readings.</p>
              ) : (
                <button
                  type="button"
                  onClick={() => completeChallengeStep(c.id)}
                  className="rounded-full border-2 border-[#0B3D2E] px-4 py-2 text-sm font-semibold text-[#0B3D2E] hover:bg-[#B6FF3B]"
                >
                  Log a step
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Rankings */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">Block rankings</h2>
          <ol className="mt-3 space-y-2">
            {rankedBlocks.map((b) => (
              <li key={b.id} className="flex items-center justify-between rounded-xl bg-[#F6FBF4] px-4 py-2.5">
                <span className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B3D2E] text-sm font-bold text-[#B6FF3B]">
                    {b.rank}
                  </span>
                  <span className="font-medium text-[#0B3D2E]">{b.name}</span>
                </span>
                <span className="text-sm font-semibold text-[#0B3D2E]">{b.totalPoints} pts</span>
              </li>
            ))}
          </ol>
        </div>

        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">Top residents</h2>
          <ol className="mt-3 space-y-2">
            {rankedResidents.map((r) => {
              const isYou = r.id === state.activeResidentId;
              return (
                <li
                  key={r.id}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 ${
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
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Rules */}
      <div className={CARD}>
        <h2 className="font-bold text-[#0B3D2E]">How points and ranks work</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#0B3D2E]">
          {POINT_RULE_EXPLANATIONS.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default CommunityPage;
