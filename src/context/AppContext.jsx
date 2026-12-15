import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { bookSession } from '../services/bookingService';
import { createOffer } from '../services/offerService';
import { cancelSession, completeSession, rateSession } from '../services/sessionService';
import { loadState, resetState, saveState } from '../services/storageService';
import { getMemberBalance, getWalletSummary } from '../utils/calculations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState());
  const [toasts, setToasts] = useState([]);

  // Persist every state change immediately to LocalStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const currentMember = useMemo(
    () => state.members.find((m) => m.id === state.currentMemberId) || state.members[0],
    [state.members, state.currentMemberId]
  );

  const currentBalance = useMemo(
    () => getMemberBalance(currentMember, state.transactions),
    [currentMember, state.transactions]
  );

  const currentWalletSummary = useMemo(
    () => getWalletSummary(currentMember, state.transactions),
    [currentMember, state.transactions]
  );

  const switchMember = useCallback(
    (memberId) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        currentMemberId: memberId,
      }));
      addToast(`Switched active profile to ${target.name}`, 'info');
    },
    [state.members, addToast]
  );

  const handleBookSession = useCallback(
    ({ offerId, slotId }) => {
      const result = bookSession(state, {
        offerId,
        slotId,
        learnerId: currentMember.id,
        referenceTime: new Date(),
      });
      if (result.success) {
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [state, currentMember.id, addToast]
  );

  const handleCancelSession = useCallback(
    (sessionId) => {
      const result = cancelSession(state, {
        sessionId,
        learnerId: currentMember.id,
        referenceTime: new Date(),
      });
      if (result.success) {
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [state, currentMember.id, addToast]
  );

  const handleCompleteSession = useCallback(
    (sessionId) => {
      const result = completeSession(state, {
        sessionId,
        mentorId: currentMember.id,
        referenceTime: new Date(),
      });
      if (result.success) {
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [state, currentMember.id, addToast]
  );

  const handleRateSession = useCallback(
    ({ sessionId, stars }) => {
      const result = rateSession(state, {
        sessionId,
        raterId: currentMember.id,
        stars,
      });
      if (result.success) {
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [state, currentMember.id, addToast]
  );

  const handleCreateOffer = useCallback(
    (input) => {
      const result = createOffer(state, {
        mentorId: currentMember.id,
        input,
      });
      if (result.success) {
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [state, currentMember.id, addToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetState();
    setState(fresh);
    addToast('Demo data has been reset to initial state.', 'info');
  }, [addToast]);

  const value = useMemo(
    () => ({
      state,
      members: state.members,
      offers: state.offers,
      sessions: state.sessions,
      transactions: state.transactions,
      currentMember,
      currentBalance,
      currentWalletSummary,
      toasts,
      dismissToast,
      addToast,
      switchMember,
      bookSession: handleBookSession,
      cancelSession: handleCancelSession,
      completeSession: handleCompleteSession,
      rateSession: handleRateSession,
      createOffer: handleCreateOffer,
      resetDemo: handleResetDemo,
    }),
    [
      state,
      currentMember,
      currentBalance,
      currentWalletSummary,
      toasts,
      dismissToast,
      addToast,
      switchMember,
      handleBookSession,
      handleCancelSession,
      handleCompleteSession,
      handleRateSession,
      handleCreateOffer,
      handleResetDemo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
