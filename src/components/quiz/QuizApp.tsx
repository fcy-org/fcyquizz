'use client';

import { useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { type QuizAnswers, type QuizState, INITIAL_ANSWERS } from '@/lib/types';
import { calculateResult, getQualificationLevel } from '@/lib/scoring';
import { getUTMParams, generateEventId } from '@/lib/utils';
import { stepPath } from '@/lib/step-url';
import { submitLead } from '@/lib/lead-submit';
import { label, OPERATION_TYPE, SEGMENT, AUDIENCE, REVENUE, WHATSAPP_USAGE, COMMERCIAL_SIZE, CLIENT_SOURCE, MARKETING, TRACK_SALES, REPURCHASE, CAPACITY, OBJECTIVE, RESULT, ROLE } from '@/lib/labels';

import ProgressBar from './ProgressBar';
import Logo from './Logo';
import Screen0Welcome from './screens/Screen0Welcome';
import Screen1Name from './screens/Screen1Name';
import ScreenWhatsAppNumber from './screens/ScreenWhatsAppNumber';
import ScreenRole from './screens/ScreenRole';
import Screen2OperationType from './screens/Screen2OperationType';
import Screen3Segment from './screens/Screen3Segment';
import Screen5Revenue from './screens/Screen5Revenue';
import Screen6Info from './screens/Screen6Info';
import Screen9ClientSource from './screens/Screen9ClientSource';
import Screen10Marketing from './screens/Screen10Marketing';
import ScreenSocialProofBreak from './screens/ScreenSocialProofBreak';
import Screen14FinalForm from './screens/Screen16FinalForm';
import Screen15Processing from './screens/Screen17Processing';
import Screen16Result from './screens/Screen18Result';

// Steps: 0=welcome, 1=name, 2=phone, 3=role, 4-9=questions/info, 10=social proof break, 11=form, 12=processing, 13=result
const PROGRESS_STEPS = [1, 2, 3, 4, 5, 6, 8, 9, 11];

export default function QuizApp() {
  const [state, setState] = useState<QuizState>(() => ({
    currentStep: 0,
    answers: INITIAL_ANSWERS,
    result: null,
    isSubmitting: false,
    utmParams: getUTMParams(),
  }));
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward
  const [submissionError, setSubmissionError] = useState('');
  const submitInFlight = useRef(false);

  const goTo = useCallback((step: number, dir = 1) => {
    setDirection(dir);
    setState(prev => ({ ...prev, currentStep: step }));
    // A query string é mantida para não perder UTMs e fbclid no meio do quiz.
    window.history.replaceState(null, '', stepPath(step) + window.location.search);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const next = useCallback(() => goTo(state.currentStep + 1, 1), [state.currentStep, goTo]);
  const back = useCallback(() => goTo(state.currentStep - 1, -1), [state.currentStep, goTo]);

  const updateAnswers = useCallback((updates: Partial<QuizAnswers>) => {
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, ...updates },
    }));
  }, []);

  const submitAndShowResult = useCallback(async () => {
    if (submitInFlight.current) return;
    submitInFlight.current = true;
    setSubmissionError('');

    const result = calculateResult(state.answers);
    const qualification = getQualificationLevel(result);

    setState(prev => ({ ...prev, result, isSubmitting: true }));
    goTo(12, 1); // show processing screen

    // Build submission payload
    const payload = {
      // Personal data
      nome_completo: state.answers.fullName,
      primeiro_nome: state.answers.firstName,
      empresa: state.answers.companyName,
      whatsapp: state.answers.whatsapp,
      whatsapp_limpo: state.answers.whatsappClean,
      email: state.answers.email,
      cnpj: state.answers.cnpj,
      cnpj_limpo: state.answers.cnpjClean,
      cidade: state.answers.city,
      estado: state.answers.state,
      cargo: state.answers.role === 'outro' ? state.answers.roleOther : label(ROLE, state.answers.role),
      // Quiz answers (labels em português)
      tipo_operacao: state.answers.operationType === 'outro' ? state.answers.operationTypeOther : label(OPERATION_TYPE, state.answers.operationType),
      segmento: state.answers.segment === 'outro' ? state.answers.segmentOther : label(SEGMENT, state.answers.segment),
      publico_atendido: label(AUDIENCE, state.answers.audience),
      faturamento: label(REVENUE, state.answers.revenue),
      uso_whatsapp: label(WHATSAPP_USAGE, state.answers.whatsappUsage),
      tamanho_comercial: label(COMMERCIAL_SIZE, state.answers.commercialSize),
      origem_clientes: label(CLIENT_SOURCE, state.answers.clientSource),
      investimento_marketing: label(MARKETING, state.answers.marketing),
      rastreio_vendas: label(TRACK_SALES, state.answers.trackSales),
      recompra: label(REPURCHASE, state.answers.repurchase),
      capacidade: label(CAPACITY, state.answers.capacity),
      objetivo: label(OBJECTIVE, state.answers.objective),
      // Result
      resultado_diagnostico: label(RESULT, result),
      nivel_qualificacao: qualification,
      // Meta e rastreamento
      event_id: generateEventId(),
      ...state.utmParams,
      ...getUTMParams(),
      // Página de entrada, sem o /etapaN da tela atual
      url_pagina: typeof window !== 'undefined' ? `${window.location.origin}/${window.location.search}` : '',
      dispositivo: typeof window !== 'undefined' ? (window.innerWidth <= 768 ? 'mobile' : 'desktop') : '',
      navegador: typeof window !== 'undefined' ? navigator.userAgent : '',
    };

    try {
      await submitLead(payload);

      // Keep the processing screen briefly after the CRM confirms receipt.
      await new Promise(r => setTimeout(r, 2500));
      goTo(13, 1);
    } catch {
      setSubmissionError('Não foi possível enviar seu cadastro. Por favor, tente novamente.');
      goTo(11, -1);
    } finally {
      submitInFlight.current = false;
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  }, [state.answers, state.utmParams, goTo]);

  // Progress bar calculation
  const showProgress = state.currentStep >= 1 && state.currentStep <= 11;
  const progressCurrent = PROGRESS_STEPS.filter(step => step <= state.currentStep).length;

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({
      x: dir > 0 ? -40 : 40,
      opacity: 0,
    }),
  };

  const renderScreen = () => {
    const props = { answers: state.answers, updateAnswers, next, back };
    switch (state.currentStep) {
      case 0: return <Screen0Welcome onStart={next} />;
      case 1: return <Screen1Name {...props} />;
      case 2: return <ScreenWhatsAppNumber {...props} />;
      case 3: return <ScreenRole {...props} />;
      case 4: return <Screen2OperationType {...props} />;
      case 5: return <Screen3Segment {...props} />;
      case 6: return <Screen5Revenue {...props} />;
      case 7: return <Screen6Info {...props} />;
      case 8: return <Screen9ClientSource {...props} />;
      case 9: return <Screen10Marketing {...props} />;
      case 10: return <ScreenSocialProofBreak {...props} />;
      case 11: return <Screen14FinalForm {...props} onSubmit={submitAndShowResult} submitError={submissionError} />;
      case 12: return <Screen15Processing firstName={state.answers.firstName} />;
      case 13: return <Screen16Result answers={state.answers} />;
      default: return null;
    }
  };

  return (
    /*
     * Mobile: full-screen, single column
     * Desktop (lg+): quiz centrado num card com bordas arredondadas e respiro vertical
     */
    <div
      className="min-h-screen flex flex-col lg:items-center lg:justify-center lg:py-10"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Card container — borda e sombra só no desktop */}
      <div
        className="quiz-card w-full lg:max-w-2xl flex flex-col flex-1 lg:flex-none lg:rounded-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--color-surface)' }}
      >
        {/* Header — steps 1-10 */}
        {showProgress && (
          <header className="flex items-center justify-between px-5 pt-5 pb-2">
            <Logo />
            <button
              onClick={back}
              className="text-sm flex items-center gap-1 transition-colors"
              style={{ color: 'var(--color-text-muted)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-muted)')}
            >
              ← Voltar
            </button>
          </header>
        )}

        {/* Progress bar */}
        {showProgress && <ProgressBar current={progressCurrent} total={PROGRESS_STEPS.length} />}

        {/* Main content */}
        <main className={`flex-1 flex flex-col ${state.currentStep !== 0 ? 'px-5 md:px-8' : ''}`}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={state.currentStep}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="flex-1 flex flex-col"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
