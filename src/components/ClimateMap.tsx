import React from 'react';
import { 
  ComposableMap, 
  Geographies, 
  Geography, 
  Sphere, 
  Graticule 
} from "react-simple-maps";
import { scaleLinear } from "d3-scale";

const geoUrl = "https://raw.githubusercontent.com/lotusms/world-map-data/main/world.json";

const colorScale = scaleLinear<string>()
  .domain([10, 25])
  .range(["#0891b2", "#f43f5e"]);

interface MapProps {
  data: any[];
  onCountrySelect: (iso: string) => void;
  metric: 'avgTemp' | 'co2Emissions' | 'renewableEnergy';
}

export const ClimateMap: React.FC<MapProps> = ({ data, onCountrySelect, metric }) => {
  return (
    <div className="w-full h-full min-h-[400px] bg-slate-900/20 rounded-3xl p-4 relative overflow-hidden">
      <div className="absolute top-6 left-6 z-10">
        <h3 className="text-lg font-bold text-white mb-1">Global Heatmap</h3>
        <p className="text-sm text-slate-400">Visualizing {metric} by nation</p>
      </div>

      <ComposableMap
        projectionConfig={{
          rotate: [-10, 0, 0],
          scale: 147
        }}
        className="w-full h-full"
      >
        <Sphere stroke="#1e293b" strokeWidth={0.5} id="sphere" fill="transparent" />
        <Graticule stroke="#1e293b" strokeWidth={0.5} />
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const countryData = data.find(d => d.isoCode === geo.id || d.isoCode === geo.properties.ISO_A3);
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  onClick={() => onCountrySelect(geo.properties.ISO_A3)}
                  style={{
                    default: {
                      fill: countryData ? colorScale(countryData[metric]) : "#0f172a",
                      outline: "none",
                      stroke: "#1e293b",
                      strokeWidth: 0.5
                    },
                    hover: {
                      fill: "#22d3ee",
                      outline: "none",
                      cursor: "pointer"
                    },
                    pressed: {
                      fill: "#0891b2",
                      outline: "none"
                    }
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
    </div>
  );
};
