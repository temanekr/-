// Базовая потребность в воде (л/м²)
const baseWaterNeeds = {
    tomato: 5,
    cucumber: 7,
    potato: 4,
    wheat: 3,
    cabbage: 6
};

// Коэффициенты
function getTempFactor(temp) {
    if (temp > 30) return 1.20;
    if (temp >= 25 && temp <= 30) return 1.10;
    return 1.0;
}

function getSoilFactor(soilType) {
    if (soilType === 'sandy') return 1.15;
    if (soilType === 'clay') return 0.90;
    return 1.0;
}

function getDryFactor(dryDays) {
    return dryDays > 5 ? 1.10 : 1.0;
}

function getMoistureLevel(basePerM2, actualPerM2) {
    const ratio = actualPerM2 / basePerM2;
    if (ratio < 0.9) return { text: 'Низкий', class: 'level-low' };
    if (ratio >= 0.9 && ratio <= 1.15) return { text: 'Средний', class: 'level-medium' };
    return { text: 'Высокий', class: 'level-high' };
}

function getRecommendation(cultureName, finalWater, area, dryDays, temp, soilType) {
    let rec = '';
    if (finalWater < 30) rec = '🌱 Полив минимальный, контролируйте увлажнение.';
    else if (finalWater > 200) rec = '⚠️ Высокий расход воды. Проверьте систему полива на протечки.';
    else rec = '✅ Оптимальный режим.';

    if (dryDays > 5) rec += ' Из-за длительной засухи увеличьте частоту полива.';
    if (temp > 30) rec += ' Сильная жара – поливайте рано утром или вечером.';
    if (soilType === 'sandy') rec += ' Песчаная почва быстро теряет влагу, используйте мульчу.';
    if (soilType === 'clay') rec += ' Глинистая почва задерживает воду, избегайте переувлажнения.';
    
    return rec;
}

function calculateWater(culture, soil, temperature, area, dryDays) {
    const basePerM2 = baseWaterNeeds[culture];
    let baseTotal = basePerM2 * area;

    const tempFactor = getTempFactor(temperature);
    const soilFactor = getSoilFactor(soil);
    const dryFactor = getDryFactor(dryDays);

    let finalWater = baseTotal * tempFactor * soilFactor * dryFactor;
    finalWater = Math.round(finalWater * 10) / 10;

    const actualPerM2 = finalWater / area;
    const moistureLevel = getMoistureLevel(basePerM2, actualPerM2);
    
    const cultureNames = {
        tomato: 'Томат', cucumber: 'Огурец', potato: 'Картофель',
        wheat: 'Пшеница', cabbage: 'Капуста'
    };
    
    const recommendationText = getRecommendation(
        cultureNames[culture], finalWater, area, dryDays, temperature, soil
    );
    
    return { finalWater, moistureLevel, recommendationText, basePerM2, actualPerM2, cultureNames: cultureNames[culture] };
}

function validateInputs(temperature, area, dryDays) {
    if (isNaN(temperature) || temperature < -10 || temperature > 55) {
        return 'Введите корректную температуру (от -10 до 55 °C)';
    }
    if (isNaN(area) || area <= 0) {
        return 'Площадь должна быть положительным числом';
    }
    if (isNaN(dryDays) || dryDays < 0 || !Number.isInteger(Number(dryDays))) {
        return 'Количество дней без осадков – целое неотрицательное число';
    }
    return null;
}

function displayResult(result, area) {
    const resultDiv = document.getElementById('result');
    const contentDiv = document.getElementById('resultContent');
    
    contentDiv.innerHTML = `
        <div class="result-content">
            <p><strong>Культура:</strong> ${result.cultureNames}</p>
            <p><strong>Площадь:</strong> ${area} м²</p>
            <p><strong>Рекомендуемый объём воды:</strong> 
                <span class="water-value">${result.finalWater} литров</span>
            </p>
            <p><strong>Удельный расход:</strong> ${result.actualPerM2.toFixed(1)} л/м² 
                (база: ${result.basePerM2} л/м²)
            </p>
            <p><strong>Уровень потребности во влаге:</strong> 
                <span class="${result.moistureLevel.class}" style="padding:0.2rem 0.8rem; border-radius:2rem;">${result.moistureLevel.text}</span>
            </p>
            <div class="recommendation">
                💡 ${result.recommendationText}
            </div>
        </div>
    `;
    resultDiv.classList.remove('hidden');
    
    localStorage.setItem('lastWateringCalc', JSON.stringify({
        result, area, timestamp: new Date().toISOString()
    }));
}

function loadLastCalculation() {
    const saved = localStorage.getItem('lastWateringCalc');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            if (data.result && data.area) {
                displayResult(data.result, data.area);
            }
        } catch(e) {}
    }
}

// === ОБРАБОТЧИК ДЛЯ КНОПКИ "Рассчитать" ===
document.getElementById('calcBtn').addEventListener('click', () => {
    // получаем значения
    const culture = document.getElementById('culture').value;
    const soil = document.getElementById('soil').value;
    const temperature = parseFloat(document.getElementById('temperature').value);
    const area = parseFloat(document.getElementById('area').value);
    const dryDays = parseInt(document.getElementById('dryDays').value, 10);
    
    const errorMsg = validateInputs(temperature, area, dryDays);
    if (errorMsg) {
        alert(errorMsg);
        return;
    }
    
    const result = calculateWater(culture, soil, temperature, area, dryDays);
    displayResult(result, area);
});

// Кнопка очистки
document.getElementById('clearBtn').addEventListener('click', () => {
    document.getElementById('wateringForm').reset();
    document.getElementById('result').classList.add('hidden');
});

// Загружаем последний расчёт при старте
window.addEventListener('DOMContentLoaded', () => {
    loadLastCalculation();
});