import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { bookSession } from '../services/bookingService';
import { createOffer } from '../services/offerService';
import { cancelSession, completeSession, rateSession } from '../services/sessionService';
import { loadState, resetState, saveState } from '../services/storageService';
import { getMemberBalance, getWalletSummary } from '../utils/calculations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState());
  const stateRef = useRef(state);
  const [toasts, setToasts] = useState([]);

  // Keep ref and LocalStorage synchronized with every state update
  useEffect(() => {
    stateRef.current = state;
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
      const latest = stateRef.current;
      const target = latest.members.find((m) => m.id === memberId);
      if (!target) return;
      const nextState = {
        ...latest,
        currentMemberId: memberId,
      };
      stateRef.current = nextState;
      setState(nextState);
      addToast(`Switched active profile to ${target.name}`, 'info');
    },
    [addToast]
  );

  const handleBookSession = useCallback(
    ({ offerId, slotId }) => {
      const latest = stateRef.current;
      const activeMemberId = latest.currentMemberId || latest.members[0]?.id;
      const result = bookSession(latest, {
        offerId,
        slotId,
        learnerId: activeMemberId,
        referenceTime: new Date(),
      });
      if (result.success) {
        stateRef.current = result.nextState;
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [addToast]
  );

  const handleCancelSession = useCallback(
    (sessionId) => {
      const latest = stateRef.current;
      const activeMemberId = latest.currentMemberId || latest.members[0]?.id;
      const result = cancelSession(latest, {
        sessionId,
        learnerId: activeMemberId,
        referenceTime: new Date(),
      });
      if (result.success) {
        stateRef.current = result.nextState;
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [addToast]
  );

  const handleCompleteSession = useCallback(
    (sessionId) => {
      const latest = stateRef.current;
      const activeMemberId = latest.currentMemberId || latest.members[0]?.id;
      const result = completeSession(latest, {
        sessionId,
        mentorId: activeMemberId,
        referenceTime: new Date(),
      });
      if (result.success) {
        stateRef.current = result.nextState;
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [addToast]
  );

  const handleRateSession = useCallback(
    ({ sessionId, stars }) => {
      const latest = stateRef.current;
      const activeMemberId = latest.currentMemberId || latest.members[0]?.id;
      const result = rateSession(latest, {
        sessionId,
        raterId: activeMemberId,
        stars,
      });
      if (result.success) {
        stateRef.current = result.nextState;
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [addToast]
  );

  const handleCreateOffer = useCallback(
    (input) => {
      const latest = stateRef.current;
      const activeMemberId = latest.currentMemberId || latest.members[0]?.id;
      const result = createOffer(latest, {
        mentorId: activeMemberId,
        input,
      });
      if (result.success) {
        stateRef.current = result.nextState;
        setState(result.nextState);
        addToast(result.message, 'success');
      } else {
        addToast(result.message, 'error');
      }
      return result;
    },
    [addToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetState();
    stateRef.current = fresh;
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
