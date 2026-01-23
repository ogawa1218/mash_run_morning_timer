import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Footprints, Timer, Smile } from 'lucide-react';
import type { TimerPhase } from '../hooks/useTimer';

interface Props {
    phase: TimerPhase;
    formatTime: (s: number) => string;
    timeLeft: number;
}

export const PhaseVisualizer = ({ phase, formatTime, timeLeft }: Props) => {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center">
            <AnimatePresence mode="wait">
                {phase === 'IDLE' && (
                    <motion.div
                        key="IDLE"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="flex flex-col items-center gap-4"
                    >
                        <Smile className="w-24 h-24 text-relax-orange-400" />
                        <h2 className="text-3xl font-light text-relax-orange-800">起きる準備は良いですか？</h2>
                    </motion.div>
                )}

                {phase === 'WAKE' && (
                    <motion.div
                        key="WAKE"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center gap-6"
                    >
                        <motion.div
                            animate={{
                                scale: [1, 1.2, 1],
                                opacity: [0.8, 1, 0.8]
                            }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <Sun className="w-32 h-32 text-relax-orange-500" />
                        </motion.div>
                        <h2 className="text-4xl font-medium text-warm-gray-900">おはようございます</h2>
                        <p className="text-2xl text-relax-orange-600 font-light ml-2">{formatTime(timeLeft)}</p>
                    </motion.div>
                )}

                {phase === 'PREP' && (
                    <motion.div
                        key="PREP"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex flex-col items-center gap-6"
                    >
                        <Timer className="w-24 h-24 text-relax-orange-600" />
                        <h2 className="text-3xl font-medium text-warm-gray-800">準備の時間です</h2>
                        <div className="text-6xl font-bold text-relax-orange-700 tracking-wider">
                            {formatTime(timeLeft)}
                        </div>
                        <p className="text-warm-gray-500">ストレッチ、水分補給、着替えましょう</p>
                    </motion.div>
                )}

                {phase === 'RUN' && (
                    <motion.div
                        key="RUN"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center gap-8"
                    >
                        <motion.div
                            animate={{ x: [0, 10, 0] }}
                            transition={{ duration: 1, repeat: Infinity }}
                        >
                            <Footprints className="w-32 h-32 text-orange-600" />
                        </motion.div>
                        <h2 className="text-5xl font-bold text-orange-600">いってらっしゃい！</h2>
                        <p className="text-xl text-warm-gray-600">気持ちよく走れますように。</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
