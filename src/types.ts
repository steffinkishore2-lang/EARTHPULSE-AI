export interface ClimateRecord {
  year: number;
  country: string;
  isoCode: string;
  avgTemp: number; // Celsius
  co2Emissions: number; // Metric tons per capita
  seaLevelRise: number; // mm
  rainfall: number; // mm
  population: number; // Millions
  renewableEnergy: number; // Percentage
  extremeWeatherEvents: number; // Count
  forestArea: number; // Percentage
}

export const COUNTRIES = [
  { name: "United States", code: "USA" },
  { name: "China", code: "CHN" },
  { name: "Brazil", code: "BRA" },
  { name: "Germany", code: "DEU" },
  { name: "India", code: "IND" },
  { name: "Australia", code: "AUS" },
  { name: "Norway", code: "NOR" },
  { name: "Kenya", code: "KEN" },
  { name: "Japan", code: "JPN" },
  { name: "Canada", code: "CAN" },
  { name: "United Kingdom", code: "GBR" },
  { name: "France", code: "FRA" },
  { name: "Indonesia", code: "IDN" },
  { name: "South Africa", code: "ZAF" },
  { name: "Saudi Arabia", code: "SAU" },
  { name: "Russia", code: "RUS" },
  { name: "Mexico", code: "MEX" },
  { name: "Iceland", code: "ISL" },
  { name: "Vietnam", code: "VNM" },
  { name: "Bangladesh", code: "BGD" }
];

export const generateData = (): ClimateRecord[] => {
  const data: ClimateRecord[] = [];
  const startYear = 1990;
  const endYear = 2026;

  COUNTRIES.forEach(country => {
    let baseTemp = 15 + (Math.random() * 15 - 5); // Different base temps for different regions
    let baseCO2 = 5 + Math.random() * 15;
    let baseRenewable = country.name === "Norway" || country.name === "Iceland" ? 60 : 5 + Math.random() * 10;
    let baseForest = 10 + Math.random() * 60;
    let baseSeaLevel = 0;

    for (let year = startYear; year <= endYear; year++) {
      const yearFactor = (year - startYear) / (endYear - startYear);
      
      // Simulated trends
      const tempRise = yearFactor * (1.5 + Math.random() * 1.0);
      const co2Change = yearFactor * (Math.random() > 0.7 ? -2 : 4);
      const renewableGrowth = yearFactor * (20 + Math.random() * 30);
      const forestLoss = yearFactor * -(2 + Math.random() * 5);
      
      data.push({
        year,
        country: country.name,
        isoCode: country.code,
        avgTemp: Number((baseTemp + tempRise).toFixed(2)),
        co2Emissions: Number(Math.max(0.1, baseCO2 + co2Change).toFixed(2)),
        seaLevelRise: Number((baseSeaLevel + yearFactor * 120).toFixed(1)), // 120mm rise over 34 years
        rainfall: Number((800 + Math.random() * 400 + (Math.sin(yearFactor * 10) * 100)).toFixed(0)),
        population: Number((10 + Math.random() * 1000 + yearFactor * 200).toFixed(1)),
        renewableEnergy: Number(Math.min(100, baseRenewable + renewableGrowth).toFixed(1)),
        extremeWeatherEvents: Math.floor(Math.random() * 5 + yearFactor * 10),
        forestArea: Number(Math.max(1, baseForest + forestLoss).toFixed(1))
      });
    }
  });

  return data;
};

export const calculateSustainabilityScore = (record: ClimateRecord): number => {
  // Score 0-100
  const renewableWeight = record.renewableEnergy * 0.4;
  const forestWeight = record.forestArea * 0.3;
  const co2InvertedWeight = (1 - Math.min(1, record.co2Emissions / 20)) * 30;
  return Number((renewableWeight + forestWeight + co2InvertedWeight).toFixed(1));
};

export const calculateRiskScore = (record: ClimateRecord): number => {
  const tempRisk = Math.max(0, (record.avgTemp - 15) * 2);
  const seaLevelRisk = (record.seaLevelRise / 200) * 20;
  const extremeEventsRisk = (record.extremeWeatherEvents / 15) * 40;
  return Number(Math.min(100, tempRisk + seaLevelRisk + extremeEventsRisk).toFixed(1));
};
