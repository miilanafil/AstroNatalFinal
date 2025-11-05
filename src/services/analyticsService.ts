import { doc, updateDoc, increment, collection, addDoc, setDoc } from 'firebase/firestore'; // Добавил setDoc
import { firestore, auth } from '../config/firebase';

export const trackChartCalculation = async (chartType: string = 'natal') => {
  try {
    const user = auth.currentUser;
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    
    // ИСПРАВЛЕНО: используем правильные названия полей
    const userStatsRef = doc(firestore, 'userStats', user.uid);
    await setDoc(userStatsRef, {
      totalCalculations: increment(1),
      [`calculationsByType.${chartType}`]: increment(1),
      lastCalculation: new Date()
    }, { merge: true });

    await addDoc(collection(firestore, 'calculationEvents'), {
      userId: user.uid,
      chartType,
      timestamp: new Date(),
      date: today
    });

  } catch (error) {
    console.error('Ошибка трекинга:', error);
  }
};

export const trackAppOpen = async () => {
  try {
    const user = auth.currentUser;
    if (!user) return;

    const userStatsRef = doc(firestore, 'userStats', user.uid);
    await setDoc(userStatsRef, {
      appOpens: increment(1),
      lastOpen: new Date()
    }, { merge: true });

  } catch (error) {
    console.error('Ошибка трекинга открытия:', error);
  }
};