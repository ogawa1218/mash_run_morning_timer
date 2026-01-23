import { useState, useEffect } from 'react';

export type TimerPhase = 'IDLE' | 'WAKE' | 'PREP' | 'RUN';

interface TimerConfig {
    wakeDuration: number; // seconds
    prepDuration: number; // seconds
}

export const useTimer = (config: TimerConfig = { wakeDuration: 60, prepDuration: 900 }) => {
    const [phase, setPhase] = useState<TimerPhase>('IDLE');
    const [timeLeft, setTimeLeft] = useState(0);
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let interval: number;

        if (isActive && timeLeft > 0) {
            interval = window.setInterval(() => {
                setTimeLeft((time) => time - 1);
            }, 1000);
        } else if (isActive && timeLeft === 0) {
            handlePhaseComplete();
        }

        return () => clearInterval(interval);
    }, [isActive, timeLeft, phase]);

    const handlePhaseComplete = () => {
        if (phase === 'WAKE') {
            startPrep();
        } else if (phase === 'PREP') {
            startRun();
        }
    };

    const startWake = () => {
        setPhase('WAKE');
        setTimeLeft(config.wakeDuration);
        setIsActive(true);
    };

    const startPrep = () => {
        setPhase('PREP');
        setTimeLeft(config.prepDuration);
        setIsActive(true);
    };

    const startRun = () => {
        setPhase('RUN');
        setIsActive(false);
    };

    const reset = () => {
        setIsActive(false);
        setPhase('IDLE');
        setTimeLeft(0);
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return {
        phase,
        timeLeft,
        isActive,
        startWake,
        reset,
        formatTime,
        progress: phase === 'WAKE'
            ? 1 - (timeLeft / config.wakeDuration)
            : phase === 'PREP'
                ? 1 - (timeLeft / config.prepDuration)
                : 0
    };
};
