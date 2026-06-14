import { motion, AnimatePresence } from 'framer-motion';
import type { TargetAndTransition, Transition } from 'framer-motion';
import { Sun, Footprints, Timer, Smile, Wind, Snowflake, Flame } from 'lucide-react';
import clsx from 'clsx';
import { formatHMS } from '../lib/date';
import type { PhaseKind } from '../features/timer/phaseBuilders';

interface Props {
  kind: PhaseKind | 'IDLE';
  remainingSec: number;
  label?: string;
  setIndex?: number;
  totalSets?: number;
}

const tone: Record<PhaseKind | 'IDLE', string> = {
  IDLE: 'text-relax-orange-400',
  WAKE: 'text-relax-orange-500',
  PREP: 'text-relax-orange-600',
  WARMUP: 'text-relax-orange-400',
  RUN: 'text-white drop-shadow-md',
  WALK: 'text-relax-orange-100',
  COOLDOWN: 'text-relax-orange-200',
  DONE: 'text-relax-orange-700',
};

const Icon = ({ kind }: { kind: PhaseKind | 'IDLE' }) => {
  switch (kind) {
    case 'IDLE':
      return <Smile className="w-24 h-24" />;
    case 'WAKE':
      return <Sun className="w-32 h-32" />;
    case 'PREP':
      return <Timer className="w-24 h-24" />;
    case 'WARMUP':
      return <Wind className="w-24 h-24" />;
    case 'RUN':
      return <Flame className="w-28 h-28" />;
    case 'WALK':
      return <Footprints className="w-24 h-24" />;
    case 'COOLDOWN':
      return <Snowflake className="w-24 h-24" />;
    case 'DONE':
      return <Smile className="w-28 h-28" />;
  }
};

const motionByKind: Partial<
  Record<PhaseKind | 'IDLE', { animate: TargetAndTransition; transition: Transition }>
> = {
  WAKE: {
    animate: { scale: [1, 1.15, 1], opacity: [0.85, 1, 0.85] },
    transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
  },
  RUN: {
    animate: { y: [0, -6, 0] },
    transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
  },
  WALK: {
    animate: { x: [0, 6, 0] },
    transition: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
  },
  PREP: {
    animate: { rotate: [0, 360] },
    transition: { duration: 24, repeat: Infinity, ease: 'linear' },
  },
};

export const PhaseVisualizer = ({
  kind,
  remainingSec,
  label,
  setIndex,
  totalSets,
}: Props) => {
  const m = motionByKind[kind];
  return (
    <div className="flex flex-col items-center justify-center gap-5 text-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={kind}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.3 }}
          className={clsx('flex flex-col items-center gap-4', tone[kind])}
        >
          <motion.div
            animate={m?.animate}
            transition={m?.transition}
          >
            <Icon kind={kind} />
          </motion.div>
          <h2 className="text-3xl font-medium">
            {label ?? kind}
          </h2>
          {setIndex && totalSets && kind !== 'WARMUP' && kind !== 'COOLDOWN' && (
            <div className="text-sm opacity-80">
              セット {setIndex} / {totalSets}
            </div>
          )}
          {kind !== 'IDLE' && kind !== 'DONE' && (
            <div className="text-6xl font-light tabular-nums tracking-wider">
              {formatHMS(remainingSec)}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
