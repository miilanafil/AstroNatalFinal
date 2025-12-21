import { PlanetPosition } from '../types';
import { getInterpretation } from '../data/completeInterpretations';

// Типы для анализа
interface PersonalityTrait {
    name: string;
    score: number;
    description: string;
}

interface ElementBalance {
    огонь: number;
    земля: number;
    воздух: number;
    вода: number;
    dominant: string;
}

interface PersonalityReport {
    title: string;
    summary: string;
    strengths: string[];
    challenges: string[];
    elementBalance: ElementBalance;
    dominantPlanets: Array<{planet: string, influence: string}>;
    lifePurpose: string;
    advice: string[];
}

// Маппинг знаков к элементам
const SIGN_TO_ELEMENT: {[key: string]: string} = {
    'Овен': 'огонь',
    'Телец': 'земля',
    'Близнецы': 'воздух',
    'Рак': 'вода',
    'Лев': 'огонь',
    'Дева': 'земля',
    'Весы': 'воздух',
    'Скорпион': 'вода',
    'Стрелец': 'огонь',
    'Козерог': 'земля',
    'Водолей': 'воздух',
    'Рыбы': 'вода'
};

// Маппинг планет к сферам жизни
const PLANET_INFLUENCE: {[key: string]: string} = {
    'Солнце': 'личность, эго, жизненная цель',
    'Луна': 'эмоции, подсознание, потребности',
    'Меркурий': 'мышление, общение, обучение',
    'Венера': 'любовь, ценности, гармония',
    'Марс': 'энергия, действие, желания',
    'Юпитер': 'расширение, рост, удача',
    'Сатурн': 'дисциплина, ответственность, уроки',
    'Уран': 'изменения, инновации, свобода',
    'Нептун': 'интуиция, духовность, вдохновение',
    'Плутон': 'трансформация, власть, возрождение'
};

/**
 * Генерирует полный анализ личности на основе натальной карты
 */
export const generatePersonalityReport = (planets: PlanetPosition[]): PersonalityReport => {
    console.log('🧠 Генерируем анализ личности...');
    
    // 1. Анализируем баланс элементов
    const elementBalance = analyzeElements(planets);
    
    // 2. Определяем доминантные планеты
    const dominantPlanets = analyzeDominantPlanets(planets);
    
    // 3. Анализируем ключевые черты
    const keyTraits = analyzeKeyTraits(planets);
    
    // 4. Генерируем жизненное предназначение
    const lifePurpose = generateLifePurpose(planets, elementBalance);
    
    // 5. Формируем финальный отчет
    const report = assembleReport(
        planets,
        elementBalance,
        dominantPlanets,
        keyTraits,
        lifePurpose
    );
    
    return report;
};

/**
 * Анализирует баланс стихий (огонь, земля, воздух, вода)
 */
const analyzeElements = (planets: PlanetPosition[]): ElementBalance => {
    const elements: ElementBalance = {
        огонь: 0,
        земля: 0,
        воздух: 0,
        вода: 0,
        dominant: ''
    };
    
    planets.forEach(planet => {
        const element = SIGN_TO_ELEMENT[planet.sign];
        if (element) {
            // Исправление ошибки TypeScript
            if (element === 'огонь') {
                elements.огонь += getPlanetWeight(planet.name);
            } else if (element === 'земля') {
                elements.земля += getPlanetWeight(planet.name);
            } else if (element === 'воздух') {
                elements.воздух += getPlanetWeight(planet.name);
            } else if (element === 'вода') {
                elements.вода += getPlanetWeight(planet.name);
            }
        }
    });
    
    // Определяем доминирующий элемент
    const elementEntries = Object.entries({
        огонь: elements.огонь,
        земля: elements.земля,
        воздух: elements.воздух,
        вода: elements.вода
    });
    
    const maxElement = elementEntries.reduce((a, b) => a[1] > b[1] ? a : b);
    
    elements.dominant = maxElement[0];
    
    console.log('🔥 Баланс элементов:', elements);
    return elements;
};

/**
 * Вес планеты в анализе
 */
const getPlanetWeight = (planetName: string): number => {
    const weights: {[key: string]: number} = {
        'Солнце': 3,
        'Луна': 3,
        'Меркурий': 2,
        'Венера': 2,
        'Марс': 2,
        'Юпитер': 1.5,
        'Сатурн': 1.5,
        'Уран': 1,
        'Нептун': 1,
        'Плутон': 1
    };
    
    return weights[planetName] || 1;
};

/**
 * Определяет наиболее влиятельные планеты
 */
const analyzeDominantPlanets = (planets: PlanetPosition[]): Array<{planet: string, influence: string}> => {
    // Сортируем планеты по весу
    const weightedPlanets = planets.map(p => ({
        planet: p.name,
        weight: getPlanetWeight(p.name),
        sign: p.sign,
        house: p.house
    })).sort((a, b) => b.weight - a.weight);
    
    // Берем топ-3 планеты
    const topPlanets = weightedPlanets.slice(0, 3);
    
    return topPlanets.map(p => ({
        planet: p.planet,
        influence: `${p.planet} в ${p.sign} (дом ${p.house}) - ${PLANET_INFLUENCE[p.planet] || 'сильное влияние'}`
    }));
};

/**
 * Анализирует ключевые черты личности
 */
const analyzeKeyTraits = (planets: PlanetPosition[]): PersonalityTrait[] => {
    const traits: PersonalityTrait[] = [];
    
    // Анализ по Солнцу
    const sun = planets.find(p => p.name === 'Солнце');
    if (sun) {
        const interpretation = getInterpretation(sun.name, sun.sign);
        traits.push({
            name: 'Основная личность',
            score: 10,
            description: `Ваше Солнце в ${sun.sign} определяет ядро личности: ${interpretation.keywords.join(', ')}`
        });
    }
    
    // Анализ по Луне
    const moon = planets.find(p => p.name === 'Луна');
    if (moon) {
        const interpretation = getInterpretation(moon.name, moon.sign);
        traits.push({
            name: 'Эмоциональная природа',
            score: 9,
            description: `Луна в ${moon.sign} показывает: ${interpretation.keywords.join(', ')}`
        });
    }
    
    // Анализ по Венере и Марсу
    const venus = planets.find(p => p.name === 'Венера');
    const mars = planets.find(p => p.name === 'Марс');
    
    if (venus && mars) {
        traits.push({
            name: 'Отношения и действия',
            score: 8,
            description: `Вы проявляете любовь через ${venus.sign}, а действуете с энергией ${mars.sign}`
        });
    }
    
    return traits;
};

/**
 * Генерирует жизненное предназначение
 */
const generateLifePurpose = (planets: PlanetPosition[], elements: ElementBalance): string => {
    const sun = planets.find(p => p.name === 'Солнце');
    const saturn = planets.find(p => p.name === 'Сатурн');
    
    const purposes: string[] = [];
    
    if (sun) {
        const sunInterpretation = getInterpretation(sun.name, sun.sign);
        purposes.push(`Ваша основная задача - развивать качества ${sun.sign}: ${sunInterpretation.keywords.slice(0, 2).join(' и ')}`);
    }
    
    if (saturn) {
        purposes.push(`Важные уроки связаны с ${PLANET_INFLUENCE['Сатурн']} через знак ${saturn.sign}`);
    }
    
    purposes.push(`Ваша энергия преимущественно ${elements.dominant}, что означает ${getElementMeaning(elements.dominant)}`);
    
    return purposes.join('. ');
};

/**
 * Значение доминирующего элемента
 */
const getElementMeaning = (element: string): string => {
    const meanings: {[key: string]: string} = {
        'огонь': 'энтузиазм, инициативу, творческую искру',
        'земля': 'практичность, стабильность, материальные достижения',
        'воздух': 'общение, интеллект, социальные связи',
        'вода': 'эмоции, интуицию, глубину чувств'
    };
    
    return meanings[element] || 'уникальное сочетание качеств';
};

/**
 * Собирает финальный отчет
 */
const assembleReport = (
    planets: PlanetPosition[],
    elements: ElementBalance,
    dominantPlanets: Array<{planet: string, influence: string}>,
    keyTraits: PersonalityTrait[],
    lifePurpose: string
): PersonalityReport => {
    
    // Определяем заголовок на основе Солнца и Луны
    const sun = planets.find(p => p.name === 'Солнце');
    const moon = planets.find(p => p.name === 'Луна');
    
    let title = 'Уникальная личность';
    if (sun && moon) {
        title = `${sun.sign} с душой ${moon.sign}`;
    }
    
    // Формируем сводку
    const summary = `Ваша карта показывает сильный акцент на ${elements.dominant} энергию с доминирующим влиянием ${dominantPlanets[0]?.planet || 'Солнца'}. ${lifePurpose}`;
    
    // Сильные стороны на основе планет в сильных позициях
    const strengths = [
        `Сильная ${sun?.sign || ''} воля и целеустремленность`,
        `Глубокое ${moon?.sign || ''} эмоциональное восприятие`,
        elements.dominant === 'огонь' ? 'Лидерские качества и инициатива' :
        elements.dominant === 'земля' ? 'Практичность и надежность' :
        elements.dominant === 'воздух' ? 'Коммуникабельность и интеллект' :
        'Эмпатия и интуиция',
        'Способность учиться на жизненных уроках (Сатурн)',
        'Потенциал для духовного роста (Нептун, Юпитер)'
    ];
    
    // Вызовы на основе сложных аспектов
    const challenges = [
        `Балансировать ${sun?.sign || ''} и ${moon?.sign || ''} энергии`,
        elements.dominant === 'огонь' ? 'Управлять импульсивностью' :
        elements.dominant === 'земля' ? 'Преодолевать ригидность' :
        elements.dominant === 'воздух' ? 'Глубоко сосредотачиваться' :
        'Защищать эмоциональные границы',
        'Интегрировать разные части личности',
        'Находить баланс между свободой и ответственностью',
        'Реализовывать потенциал в практической жизни'
    ];
    
    // Практические советы
    const advice = [
        `Развивайте качества ${elements.dominant} элемента`,
        `Обратите особое внимание на сферу дома ${planets.find(p => p.name === 'Солнце')?.house || '1'}`,
        'Используйте периоды ретро-планет для внутренней работы',
        `Ищите занятия, которые сочетают ${sun?.sign || ''} и ${moon?.sign || ''} энергии`,
        'Доверяйте своей интуиции в принятии важных решений'
    ];
    
    return {
        title,
        summary,
        strengths,
        challenges,
        elementBalance: elements,
        dominantPlanets,
        lifePurpose,
        advice
    };
};

/**
 * Форматирует отчет для отображения
 */
export const formatPersonalityReport = (report: PersonalityReport): string => {
    let formatted = `🌟 ${report.title}\n\n`;
    formatted += `📋 ${report.summary}\n\n`;
    
    formatted += `⚖️ БАЛАНС ЭЛЕМЕНТОВ:\n`;
    formatted += `• Огонь: ${report.elementBalance.огонь.toFixed(1)}\n`;
    formatted += `• Земля: ${report.elementBalance.земля.toFixed(1)}\n`;
    formatted += `• Воздух: ${report.elementBalance.воздух.toFixed(1)}\n`;
    formatted += `• Вода: ${report.elementBalance.вода.toFixed(1)}\n`;
    formatted += `✨ Доминирует: ${report.elementBalance.dominant}\n\n`;
    
    formatted += `🪐 ВЛИЯТЕЛЬНЫЕ ПЛАНЕТЫ:\n`;
    report.dominantPlanets.forEach((p, i) => {
        formatted += `${i + 1}. ${p.planet}: ${p.influence}\n`;
    });
    formatted += '\n';
    
    formatted += `💪 СИЛЬНЫЕ СТОРОНЫ:\n`;
    report.strengths.forEach((strength, i) => {
        formatted += `• ${strength}\n`;
    });
    formatted += '\n';
    
    formatted += `🎯 ВЫЗОВЫ ДЛЯ РОСТА:\n`;
    report.challenges.forEach((challenge, i) => {
        formatted += `• ${challenge}\n`;
    });
    formatted += '\n';
    
    formatted += `🎨 ЖИЗНЕННОЕ ПРЕДНАЗНАЧЕНИЕ:\n`;
    formatted += `${report.lifePurpose}\n\n`;
    
    formatted += `💡 ПРАКТИЧЕСКИЕ СОВЕТЫ:\n`;
    report.advice.forEach((item, i) => {
        formatted += `${i + 1}. ${item}\n`;
    });
    
    return formatted;
};

export default {
    generatePersonalityReport,
    formatPersonalityReport
};