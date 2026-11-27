import { useState, useEffect, useRef } from 'react';
import {
  PRESET_BLUEPRINT_INPUT,
  buildDefensePayload,
  fetchDefenseBlueprint,
  downloadBlueprintJson,
} from './defenseApi';

export function useDefenseBlueprint() {
  const [city, setCity] = useState(PRESET_BLUEPRINT_INPUT.city_or_region);
  const [aqi, setAqi] = useState(PRESET_BLUEPRINT_INPUT.baseline_aqi);
  const [lifestyle, setLifestyle] = useState(PRESET_BLUEPRINT_INPUT.lifestyle_vertical);
  const [household, setHousehold] = useState(PRESET_BLUEPRINT_INPUT.household_profile);
  const [commute, setCommute] = useState(PRESET_BLUEPRINT_INPUT.daily_commute_mode);

  const [isTyping, setIsTyping] = useState(false);
  const [isShifting, setIsShifting] = useState(false);
  const [blueprint, setBlueprint] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingStage, setThinkingStage] = useState(null);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('routine');
  const [isCrisisOpen, setIsCrisisOpen] = useState(false);
  const [activeNavSection, setActiveNavSection] = useState('configure');
  const [error, setError] = useState(null);

  const inputBarRef = useRef(null);
  const resultsRef = useRef(null);
  const typingTimerRef = useRef(null);
  const shiftTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputBarRef.current?.focusCity();
      }
      if (e.key === 'Escape') {
        setIsCrisisOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (!blueprint || !resultsRef.current) {
        setActiveNavSection('configure');
        return;
      }
      const rect = resultsRef.current.getBoundingClientRect();
      setActiveNavSection(rect.top <= 180 ? 'blueprint' : 'configure');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [blueprint]);

  const handleTypingChange = (typingActive) => {
    if (typingActive) {
      setIsTyping(true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setIsTyping(false), 1000);
    } else {
      setIsTyping(false);
    }
  };

  const triggerContextShift = () => {
    setIsShifting(true);
    if (shiftTimerRef.current) clearTimeout(shiftTimerRef.current);
    shiftTimerRef.current = setTimeout(() => setIsShifting(false), 1100);
  };

  const handleGenerate = async (overridePayload = null) => {
    const payload =
      overridePayload || buildDefensePayload({ city, aqi, lifestyle, household, commute });

    setIsLoading(true);
    setIsTyping(false);
    setError(null);
    setProgress(12);
    setThinkingStage('scanning');

    const s1 = setTimeout(() => {
      setThinkingStage('modeling');
      setProgress(34);
    }, 650);
    const s2 = setTimeout(() => {
      setThinkingStage('purifying');
      setProgress(58);
    }, 1350);
    const s3 = setTimeout(() => {
      setThinkingStage('quantifying');
      setProgress(80);
    }, 2100);
    const s4 = setTimeout(() => {
      setThinkingStage('synthesizing');
      setProgress(93);
    }, 2800);

    try {
      const data = await fetchDefenseBlueprint(payload);
      setProgress(100);
      setBlueprint(data);
      setActiveTab('routine');

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 220);
    } catch (err) {
      setError(
        err.message || 'Blueprint orchestration failed. Please verify backend connectivity.'
      );
    } finally {
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
      clearTimeout(s4);
      setIsLoading(false);
      setThinkingStage(null);
    }
  };

  const handleTryPreset = () => {
    setCity(PRESET_BLUEPRINT_INPUT.city_or_region);
    setAqi(PRESET_BLUEPRINT_INPUT.baseline_aqi);
    setLifestyle(PRESET_BLUEPRINT_INPUT.lifestyle_vertical);
    setHousehold(PRESET_BLUEPRINT_INPUT.household_profile);
    setCommute(PRESET_BLUEPRINT_INPUT.daily_commute_mode);
    triggerContextShift();
    handleGenerate({ ...PRESET_BLUEPRINT_INPUT });
  };

  const handleDownloadBlueprint = () => downloadBlueprintJson(blueprint);

  const handleResetSession = () => {
    setBlueprint(null);
    setProgress(0);
    setError(null);
    setActiveNavSection('configure');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    city,
    setCity,
    aqi,
    setAqi,
    lifestyle,
    setLifestyle,
    household,
    setHousehold,
    commute,
    setCommute,
    isTyping,
    isShifting,
    blueprint,
    isLoading,
    thinkingStage,
    progress,
    activeTab,
    setActiveTab,
    isCrisisOpen,
    setIsCrisisOpen,
    activeNavSection,
    error,
    inputBarRef,
    resultsRef,
    handleTypingChange,
    triggerContextShift,
    handleGenerate,
    handleTryPreset,
    handleDownloadBlueprint,
    handleResetSession,
  };
}
