import { useEffect, useState } from 'react';
import { fetchVehicleAnalytics } from './api/analyticsApi';
import { HeaderBanner, KpiGrid } from './components/HeaderAndKpis';
import { TelemetryCharts } from './components/TelemetryCharts';
import { GovernanceAndLogicBoxes } from './components/GovernanceAndLogicBoxes';

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicleAnalytics()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#00F2FE] font-mono-tech">
        Ingesting & processing 24h vehicle telemetry...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-red-950/40 border border-red-500/40 text-red-200 rounded-xl p-6 max-w-md">
          <h2 className="font-bold mb-1">Telemetry Pipeline Error</h2>
          <p className="text-sm font-mono-tech">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <HeaderBanner metadata={data.metadata} />
      <KpiGrid summary={data.summary} />
      <TelemetryCharts
        timelineSeries={data.timelineSeries}
        hourlyBreakdown={data.hourlyBreakdown}
      />
      <GovernanceAndLogicBoxes
        warnings={data.warnings}
        assumptions={data.assumptions}
        refillEvents={[
          ...(data.summary.fuel.refillEvents || []),
          ...(data.summary.adBlue.refillEvents || []),
        ]}
      />
    </main>
  );
}