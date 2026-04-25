import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BarChart3, BrainCircuit, ChevronDown, Download, MapPin, Sparkles } from 'lucide-react';
import PricePredictionChart from './PricePredictionChart';
import { CropService, MandiPredictionResult } from '../services/cropService';

interface PredictionState {
  result: MandiPredictionResult | null;
  loading: boolean;
  error: string | null;
}

interface PricePredictionPageProps {
  onBack?: () => void;
}

interface MandiOption {
  id: string;
  label: string;
  market: string;
  district: string;
  state: string;
}

const CROP_OPTIONS = [
  'Rice',
  'Wheat',
  'Maize',
  'Jowar',
  'Bajra',
  'Ragi',
  'Barley',
  'Paddy(Dhan)(Common)',
  'Paddy(Dhan)(Basmati)',
  'Arhar (Tur/Red Gram)(Whole)',
  'Bengal Gram(Gram)(Whole)',
  'Black Gram (Urd Beans)(Whole)',
  'Green Gram (Moong)(Whole)',
  'Masur Dal',
  'Soyabean',
  'Groundnut',
  'Sesamum(Sesame,Gingelly,Til)',
  'Sunflower',
  'Cotton',
  'Mustard',
  'Onion',
  'Tomato',
  'Potato',
  'Brinjal',
  'Cabbage',
  'Cauliflower',
  'Bhindi(Ladies Finger)',
  'Green Chilli',
  'Cucumber(Kheera)',
  'Bottle gourd',
  'Bitter gourd',
  'Beans',
  'Carrot',
  'Garlic',
  'Ginger(Green)',
  'Turmeric',
  'Coriander(Leaves)',
  'Banana',
  'Mango',
  'Papaya',
  'Guava',
  'Apple',
  'Lemon',
  'Coconut',
  'Sugarcane',
  'Copra',
  'Tamarind Fruit',
  'Dry Chillies',
  'Jeera',
  'Cumin Seed(Jeera)',
  'Coriander(Seeds)',
  'Fenugreek (Methi Seeds)',
  'Cardamoms'
];

const MANDI_OPTIONS: MandiOption[] = [
  { id: 'guntur-ap', label: 'Guntur Mandi', market: 'Guntur Mandi', district: 'Guntur', state: 'Andhra Pradesh' },
  { id: 'kurnool-ap', label: 'Kurnool Market Yard', market: 'Kurnool Market Yard', district: 'Kurnool', state: 'Andhra Pradesh' },
  { id: 'tirupati-ap', label: 'Tirupati Mandi', market: 'Tirupati Mandi', district: 'Tirupati', state: 'Andhra Pradesh' },
  { id: 'vijayawada-ap', label: 'Vijayawada Mandi', market: 'Vijayawada Mandi', district: 'Krishna', state: 'Andhra Pradesh' },
  { id: 'adilabad-ts', label: 'Adilabad Mandi', market: 'Adilabad Mandi', district: 'Adilabad', state: 'Telangana' },
  { id: 'warangal-ts', label: 'Warangal Market', market: 'Warangal Market', district: 'Warangal', state: 'Telangana' },
  { id: 'khammam-ts', label: 'Khammam Mandi', market: 'Khammam Mandi', district: 'Khammam', state: 'Telangana' },
  { id: 'nizamabad-ts', label: 'Nizamabad Mandi', market: 'Nizamabad Mandi', district: 'Nizamabad', state: 'Telangana' },
  { id: 'mysuru-ka', label: 'Mysuru APMC', market: 'Mysuru APMC', district: 'Mysuru', state: 'Karnataka' },
  { id: 'hubballi-ka', label: 'Hubballi APMC', market: 'Hubballi APMC', district: 'Dharwad', state: 'Karnataka' },
  { id: 'raichur-ka', label: 'Raichur Market', market: 'Raichur Market', district: 'Raichur', state: 'Karnataka' },
  { id: 'davangere-ka', label: 'Davangere Mandi', market: 'Davangere Mandi', district: 'Davangere', state: 'Karnataka' },
  { id: 'azamgarh-up', label: 'Azamgarh Mandi', market: 'Azamgarh Mandi', district: 'Azamgarh', state: 'Uttar Pradesh' },
  { id: 'lucknow-up', label: 'Lucknow Mandi', market: 'Lucknow Mandi', district: 'Lucknow', state: 'Uttar Pradesh' },
  { id: 'kanpur-up', label: 'Kanpur Market', market: 'Kanpur Market', district: 'Kanpur Nagar', state: 'Uttar Pradesh' },
  { id: 'agra-up', label: 'Agra Mandi', market: 'Agra Mandi', district: 'Agra', state: 'Uttar Pradesh' },
  { id: 'jaipur-rj', label: 'Jaipur Mandi', market: 'Jaipur Mandi', district: 'Jaipur', state: 'Rajasthan' },
  { id: 'kota-rj', label: 'Kota Mandi', market: 'Kota Mandi', district: 'Kota', state: 'Rajasthan' },
  { id: 'jodhpur-rj', label: 'Jodhpur Market', market: 'Jodhpur Market', district: 'Jodhpur', state: 'Rajasthan' },
  { id: 'sikar-rj', label: 'Sikar Mandi', market: 'Sikar Mandi', district: 'Sikar', state: 'Rajasthan' },
  { id: 'indore-mp', label: 'Indore Chhawani Mandi', market: 'Indore Chhawani Mandi', district: 'Indore', state: 'Madhya Pradesh' },
  { id: 'bhopal-mp', label: 'Bhopal Mandi', market: 'Bhopal Mandi', district: 'Bhopal', state: 'Madhya Pradesh' },
  { id: 'ujjain-mp', label: 'Ujjain Mandi', market: 'Ujjain Mandi', district: 'Ujjain', state: 'Madhya Pradesh' },
  { id: 'ratlam-mp', label: 'Ratlam Market', market: 'Ratlam Market', district: 'Ratlam', state: 'Madhya Pradesh' },
  { id: 'pune-mh', label: 'Pune APMC', market: 'Pune APMC', district: 'Pune', state: 'Maharashtra' },
  { id: 'nashik-mh', label: 'Nashik Lasalgaon', market: 'Lasalgaon', district: 'Nashik', state: 'Maharashtra' },
  { id: 'nagpur-mh', label: 'Nagpur Mandi', market: 'Nagpur Mandi', district: 'Nagpur', state: 'Maharashtra' },
  { id: 'solapur-mh', label: 'Solapur Market', market: 'Solapur Market', district: 'Solapur', state: 'Maharashtra' },
  { id: 'ahmedabad-gj', label: 'Ahmedabad Mandi', market: 'Ahmedabad Mandi', district: 'Ahmedabad', state: 'Gujarat' },
  { id: 'rajkot-gj', label: 'Rajkot Mandi', market: 'Rajkot Mandi', district: 'Rajkot', state: 'Gujarat' },
  { id: 'surat-gj', label: 'Surat Market', market: 'Surat Market', district: 'Surat', state: 'Gujarat' },
  { id: 'bhavnagar-gj', label: 'Bhavnagar Mandi', market: 'Bhavnagar Mandi', district: 'Bhavnagar', state: 'Gujarat' }
];

const PricePredictionPage: React.FC<PricePredictionPageProps> = ({ onBack }) => {
  const [cropName, setCropName] = useState('Rice');
  const [cropId, setCropId] = useState<string | null>(null);
  const [selectedMandiId, setSelectedMandiId] = useState('guntur-ap');
  const [daysAhead, setDaysAhead] = useState(30);
  const [years, setYears] = useState(5);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [predictionState, setPredictionState] = useState<PredictionState>({
    result: null,
    loading: false,
    error: null
  });

  const selectedMandi = useMemo(
    () => MANDI_OPTIONS.find((mandi) => mandi.id === selectedMandiId) || MANDI_OPTIONS[0],
    [selectedMandiId]
  );

  useEffect(() => {
    let mounted = true;

    const lookupCrop = async () => {
      setLookupLoading(true);
      try {
        const crops = await CropService.searchCrops(cropName);
        if (mounted) {
          setCropId(crops[0]?._id || null);
        }
      } catch (error) {
        console.warn('Crop lookup failed:', error);
        if (mounted) {
          setCropId(null);
        }
      } finally {
        if (mounted) {
          setLookupLoading(false);
        }
      }
    };

    lookupCrop();

    return () => {
      mounted = false;
    };
  }, [cropName]);

  const handleGeneratePredictions = async () => {
    setPredictionState({ result: null, loading: true, error: null });

    try {
      const result = await CropService.generateAdvancedMandiPredictions({
        cropId: cropId || undefined,
        cropName,
        mandi: selectedMandi.label,
        market: selectedMandi.market,
        state: selectedMandi.state,
        district: selectedMandi.district,
        daysAhead,
        years
      });

      setPredictionState({
        result,
        loading: false,
        error: null
      });
    } catch (error: any) {
      setPredictionState({
        result: null,
        loading: false,
        error: error?.response?.data?.error || error?.message || 'Failed to generate mandi predictions'
      });
    }
  };

  const handleDownloadReport = () => {
    if (!predictionState.result) {
      return;
    }

    const blob = new Blob([JSON.stringify({
      cropName,
      mandi: selectedMandi.label,
      market: selectedMandi.market,
      state: selectedMandi.state,
      district: selectedMandi.district,
      generatedAt: new Date().toISOString(),
      ...predictionState.result
    }, null, 2)], { type: 'application/json' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cropName.toLowerCase().replace(/\s+/g, '-')}-${selectedMandi.label.toLowerCase().replace(/\s+/g, '-')}-mandi-forecast.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const result = predictionState.result;

  return (
    <div className="space-y-6">
      {onBack && (
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="inline-flex items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </button>
        </div>
      )}

      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-lime-900 p-6 text-white shadow-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100">
              <Sparkles size={14} className="mr-2" />
              Advanced mandi forecasting
            </div>
            <h1 className="text-3xl font-bold sm:text-4xl">Realistic mandi price prediction with volatility controls</h1>
            <p className="mt-3 text-sm text-emerald-50/90 sm:text-base">
              Uses multi-year mandi history, weather, arrivals, festival demand, MSP, moving averages, volatility signals,
              and a hybrid ensemble designed to avoid monotonic or unrealistically smooth price paths.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm sm:min-w-[340px]">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-emerald-100/80">Forecast horizon</p>
              <p className="mt-1 text-2xl font-bold">{daysAhead} days</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-emerald-100/80">History horizon</p>
              <p className="mt-1 text-2xl font-bold">{years} years</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex items-center">
            <BrainCircuit className="mr-3 text-emerald-600" size={22} />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Mandi model setup</h2>
              <p className="text-sm text-slate-500">Pick a crop and mandi from the government-style commodity universe and run the volatility-aware forecast.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Crop</span>
              <div className="relative">
                <select
                  value={cropName}
                  onChange={(event) => setCropName(event.target.value)}
                  className="w-full appearance-none rounded-2xl border border-slate-200 px-4 py-3 pr-10 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  {CROP_OPTIONS.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-3.5 text-slate-400" size={18} />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Mandi</span>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-4 top-3.5 text-slate-400" size={18} />
                <select
                  value={selectedMandiId}
                  onChange={(event) => setSelectedMandiId(event.target.value)}
                  className="w-full appearance-none rounded-2xl border border-slate-200 py-3 pl-11 pr-10 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  {MANDI_OPTIONS.map((mandi) => (
                    <option key={mandi.id} value={mandi.id}>
                      {mandi.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-3.5 text-slate-400" size={18} />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Forecast days</span>
              <input
                type="number"
                value={daysAhead}
                min={7}
                max={90}
                onChange={(event) => setDaysAhead(Math.max(7, Math.min(90, Number(event.target.value) || 30)))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">History years</span>
              <input
                type="number"
                value={years}
                min={2}
                max={5}
                onChange={(event) => setYears(Math.max(2, Math.min(5, Number(event.target.value) || 5)))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <span className="font-semibold text-slate-800">{selectedMandi.label}</span>
            {` maps to ${selectedMandi.district}, ${selectedMandi.state} in the backend. State and district inputs are hidden because mandi selection is enough.`}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleGeneratePredictions}
              disabled={predictionState.loading}
              className="inline-flex items-center rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <BarChart3 size={18} className="mr-2" />
              {predictionState.loading ? 'Training and forecasting...' : 'Generate mandi forecast'}
            </button>

            <button
              onClick={handleDownloadReport}
              disabled={!result}
              className="inline-flex items-center rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={18} className="mr-2" />
              Download report
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-bold text-slate-900">Data and model guardrails</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-800">Crop registry</p>
              <p className="mt-1 text-slate-600">
                {lookupLoading ? 'Checking crop registry...' : cropId ? 'Matched crop record found.' : 'Using selected crop label even if a crop ID is not present yet.'}
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="font-semibold text-emerald-900">Commodity options</p>
              <p className="mt-1 text-emerald-700">
                Dropdown includes many common commodities typically seen in the Government mandi dataset, including cereals, pulses, vegetables, fruits, oilseeds, and spices.
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="font-semibold text-amber-900">Anti-smoothing rule</p>
              <p className="mt-1 text-amber-700">
                If the path becomes monotonic or too smooth, the backend applies volatility correction and retraining logic automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {predictionState.error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {predictionState.error}
        </div>
      )}

      {result && (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Years covered</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{result.historicalDataSummary.yearsCovered}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Data points</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{result.historicalDataSummary.dataPoints}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Gov records used</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{result.historicalDataSummary.governmentRecordsUsed}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Volatility stddev</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{result.diagnostics.volatilityStdDev}</p>
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Validation metrics</h3>
              <div className="mt-4 space-y-3">
                {Object.entries(result.validationMetrics).map(([modelName, metrics]) => (
                  <div key={modelName} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-800">{modelName}</p>
                      <p className="text-sm text-slate-500">weight {(result.modelWeights[modelName] || 0).toFixed(2)}</p>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      RMSE {metrics.rmse} | MAE {metrics.mae} | MAPE {metrics.mape}%
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Diagnostics and feature set</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className={`rounded-2xl p-4 ${result.diagnostics.monotonicityDetected ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                  <p className="font-semibold text-slate-900">Monotonicity</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {result.diagnostics.monotonicityDetected ? 'Detected and corrected' : 'No monotonic drift detected'}
                  </p>
                </div>
                <div className={`rounded-2xl p-4 ${result.diagnostics.smoothnessFlag ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                  <p className="font-semibold text-slate-900">Smoothness</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {result.diagnostics.smoothnessFlag ? 'Correction applied' : 'Natural short-term fluctuations preserved'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {result.featureSet.map((feature) => (
                  <span key={feature} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <PricePredictionChart
            cropName={`${cropName} - ${selectedMandi.label}`}
            predictions={result.predictions}
            trendAnalysis={result.trendAnalysis || undefined}
            optimalStrategy={result.optimalSellingStrategy || undefined}
            loading={predictionState.loading}
          />

          {result.externalFactors && (
            <section className="grid gap-4 lg:grid-cols-2">
              {result.externalFactors.weather && (
                <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <h3 className="text-lg font-bold text-slate-900">Weather context</h3>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-700">
                    <div className="rounded-2xl bg-sky-50 p-4">
                      <p className="text-slate-500">Location</p>
                      <p className="mt-1 font-semibold">{result.externalFactors.weather.location || selectedMandi.district}</p>
                    </div>
                    <div className="rounded-2xl bg-sky-50 p-4">
                      <p className="text-slate-500">Condition</p>
                      <p className="mt-1 font-semibold">{result.externalFactors.weather.weather_condition || 'Unavailable'}</p>
                    </div>
                    <div className="rounded-2xl bg-sky-50 p-4">
                      <p className="text-slate-500">Temperature</p>
                      <p className="mt-1 font-semibold">{result.externalFactors.weather.temperature} C</p>
                    </div>
                    <div className="rounded-2xl bg-sky-50 p-4">
                      <p className="text-slate-500">Rainfall</p>
                      <p className="mt-1 font-semibold">{result.externalFactors.weather.rainfall} mm</p>
                    </div>
                  </div>
                </div>
              )}

              {result.externalFactors.governmentPrices && (
                <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <h3 className="text-lg font-bold text-slate-900">Recent mandi records</h3>
                  <div className="mt-4 space-y-3">
                    {result.externalFactors.governmentPrices.slice(0, 4).map((item: any, index: number) => (
                      <div key={`${item.market || item.district || 'market'}-${index}`} className="rounded-2xl bg-slate-50 p-4">
                        <p className="font-semibold text-slate-800">{item.market || item.district || selectedMandi.label}</p>
                        <p className="mt-1 text-sm text-slate-600">Modal price: Rs. {item.modal_price ?? item.modalPrice ?? 'N/A'}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.arrival_date || 'Date unavailable'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default PricePredictionPage;
