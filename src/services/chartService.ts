import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  limit
} from 'firebase/firestore';
import { firestore, auth } from '../config/firebase';
import { ChartData, BirthData } from '../types';

export interface SavedChart {
  id: string;
  userId: string;
  chartName: string;
  birthData: BirthData;
  chartData: ChartData;
  createdAt: any;
  updatedAt: any;
  isFavorite: boolean;
  tags: string[];
}

export const saveChartCalculation = async (
  birthData: BirthData, 
  chartData: ChartData, 
  chartName: string,
  tags: string[] = []
): Promise<{ id: string | null; error: string | null }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { id: null, error: 'Пользователь не авторизован' };
    }

    // ИСПРАВЛЕНО: переименовал переменную чтобы избежать конфликта
    const chartDocument = {
      userId: user.uid,
      chartName,
      birthData: {
        ...birthData,
        date: birthData.date.toISOString()
      },
      chartData, // используем параметр chartData
      tags,
      isFavorite: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(firestore, 'charts'), chartDocument);
    
    console.log('✅ Карта сохранена с ID:', docRef.id);
    return { id: docRef.id, error: null };
  } catch (error: any) {
    console.error('❌ Ошибка сохранения:', error);
    return { id: null, error: error.message };
  }
};

export const getUserCharts = async (): Promise<{ charts: SavedChart[]; error: string | null }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { charts: [], error: 'Пользователь не авторизован' };
    }

    const chartsQuery = query(
      collection(firestore, 'charts'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(chartsQuery);
    
    const charts = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        birthData: {
          ...data.birthData,
          date: new Date(data.birthData.date)
        }
      } as SavedChart;
    });

    console.log(`📊 Загружено ${charts.length} карт`);
    return { charts, error: null };
  } catch (error: any) {
    console.error('❌ Ошибка загрузки:', error);
    return { charts: [], error: error.message };
  }
};

export const getChartById = async (chartId: string): Promise<{ chart: SavedChart | null; error: string | null }> => {
  try {
    const docRef = doc(firestore, 'charts', chartId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      const chart = {
        id: docSnap.id,
        ...data,
        birthData: {
          ...data.birthData,
          date: new Date(data.birthData.date)
        }
      } as SavedChart;
      
      return { chart, error: null };
    } else {
      return { chart: null, error: 'Карта не найдена' };
    }
  } catch (error: any) {
    return { chart: null, error: error.message };
  }
};

export const updateChart = async (
  chartId: string, 
  updates: Partial<SavedChart>
): Promise<{ error: string | null }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { error: 'Пользователь не авторизован' };
    }

    await updateDoc(doc(firestore, 'charts', chartId), {
      ...updates,
      updatedAt: serverTimestamp()
    });

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
};

export const deleteChart = async (chartId: string): Promise<{ error: string | null }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { error: 'Пользователь не авторизован' };
    }

    await deleteDoc(doc(firestore, 'charts', chartId));
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
};

export const toggleFavorite = async (chartId: string, isFavorite: boolean): Promise<{ error: string | null }> => {
  return updateChart(chartId, { isFavorite });
};

export const addTagToChart = async (chartId: string, tag: string): Promise<{ error: string | null }> => {
  try {
    const { chart } = await getChartById(chartId);
    if (!chart) {
      return { error: 'Карта не найдена' };
    }

    const updatedTags = [...new Set([...chart.tags, tag])];
    return updateChart(chartId, { tags: updatedTags });
  } catch (error: any) {
    return { error: error.message };
  }
};

export const getRecentCharts = async (count: number = 5): Promise<{ charts: SavedChart[]; error: string | null }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { charts: [], error: 'Пользователь не авторизован' };
    }

    const chartsQuery = query(
      collection(firestore, 'charts'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(count)
    );

    const querySnapshot = await getDocs(chartsQuery);
    const charts = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as SavedChart));

    return { charts, error: null };
  } catch (error: any) {
    return { charts: [], error: error.message };
  }
};