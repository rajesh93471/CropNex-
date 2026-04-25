import React, { useState } from 'react';
import { AlertCircle, Calendar, Target, TrendingDown, TrendingUp } from 'lucide-react';
import {
  AIGeneratedPrediction,
  OptimalSellingStrategy,
  TrendAnalysis,
} from '../services/cropService';

interface PricePredictionChartProps {
  cropName?: string;
  predictions?: AIGeneratedPrediction[];
  trendAnalysis?: TrendAnalysis;
  optimalStrategy?: OptimalSellingStrategy;
  loading?: boolean;
}

const PricePredictionChart: React.FC<PricePredictionChartProps> = ({
  cropName = 'Crop',
  predictions = [],
  trendAnalysis,
  optimalStrategy,
  loading = false,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<'price' | 'confidence'>('price');

  if (loading) {
    return (
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 rounded bg-slate-200" />
          <div className="h-72 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!predictions.length) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <AlertCircle className="mx-auto mb-3 text-slate-400" size={32} />
        <p className="text-slate-500">No predictions available yet.</p>
      </div>
    );
  }

  const maxPrice = Math.max(...predictions.map((prediction) => prediction.predictedPrice));
  const minPrice = Math.min(...predictions.map((prediction) => prediction.predictedPrice));
  const priceRange = Math.max(1, maxPrice - minPrice);

  const getBarHeight = (prediction: AIGeneratedPrediction) => {
    if (selectedMetric === 'confidence') {
      return (prediction.confidenceScore / 100) * 220 + 20;
    }

    return ((prediction.predictedPrice - minPrice) / priceRange) * 220 + 20;
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'upward') {
      return 'text-emerald-600';
    }

    if (trend === 'downward') {
      return 'text-rose-600';
    }

    return 'text-amber-600';
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'upward') {
      return <TrendingUp size={16} className="mr-1" />;
    }

    if (trend === 'downward') {
      return <TrendingDown size={16} className="mr-1" />;
    }

    return <AlertCircle size={16} className="mr-1" />;
  };

  const recommendationTone = trendAnalysis?.recommendation.includes('SELL')
    ? 'border-rose-300 bg-rose-50 text-rose-800'
    : trendAnalysis?.recommendation.includes('BUY')
      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
      : 'border-amber-300 bg-amber-50 text-amber-800';

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Predicted peak</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            Rs. {Math.max(...predictions.map((prediction) => prediction.predictedPrice)).toFixed(2)}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Average confidence</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {Math.round(
              predictions.reduce((sum, prediction) => sum + prediction.confidenceScore, 0) / predictions.length
            )}
            %
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Current trend</p>
          <p className={`mt-2 flex items-center text-2xl font-bold ${getTrendColor(trendAnalysis?.trend || predictions[0].trendDirection)}`}>
            {getTrendIcon(trendAnalysis?.trend || predictions[0].trendDirection)}
            {(trendAnalysis?.trend || predictions[0].trendDirection).replace(/^./, (value) => value.toUpperCase())}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Model volatility</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {(trendAnalysis?.volatilityPercent ?? predictions[0].volatility).toFixed(2)}%
          </p>
        </div>
      </section>

      {trendAnalysis && (
        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Market analysis</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Current price</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">Rs. {trendAnalysis.currentPrice}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Average price</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">Rs. {trendAnalysis.averagePrice}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Momentum</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {trendAnalysis.momentumPercent && trendAnalysis.momentumPercent > 0 ? '+' : ''}
                  {trendAnalysis.momentumPercent ?? 0}%
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">RSI</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{(trendAnalysis.rsi ?? 50).toFixed(1)}</p>
              </div>
            </div>
          </div>

          <div className={`rounded-3xl border p-6 shadow-sm ${recommendationTone}`}>
            <p className="text-sm font-semibold uppercase tracking-wide">Recommendation</p>
            <p className="mt-3 text-lg font-bold">{trendAnalysis.recommendation}</p>
            <p className="mt-2 text-sm opacity-80">
              Strength: {trendAnalysis.strength || 'Neutral'} | Change since start: {trendAnalysis.priceChangePercent}%
            </p>
          </div>
        </section>
      )}

      {optimalStrategy && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center">
              <Target className="mr-2 text-emerald-600" size={18} />
              <h3 className="text-lg font-bold text-slate-900">Optimal selling strategy</h3>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-emerald-50 p-4">
                <p className="text-sm text-emerald-700">Best target</p>
                <p className="mt-2 text-3xl font-bold text-emerald-900">
                  Rs. {optimalStrategy.optimalSellingPrice}
                </p>
                <p className="mt-1 text-sm text-emerald-700">{optimalStrategy.expectedProfitPercent}% expected upside</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Recommended action</p>
                <p className="mt-2 text-xl font-bold text-slate-900">
                  {optimalStrategy.recommendedAction || 'HOLD'}
                </p>
                <p className="mt-1 text-sm text-slate-500">Risk level: {optimalStrategy.riskLevel}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-slate-600">
              <Calendar size={16} className="mr-2" />
              Optimal date: {optimalStrategy.optimalSellingDate}
              {optimalStrategy.timeToOptimal ? ` (${optimalStrategy.timeToOptimal} days away)` : ''}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Conservative path</h3>
            <div className="mt-5 rounded-2xl bg-sky-50 p-4">
              <p className="text-sm text-sky-700">Safe target price</p>
              <p className="mt-2 text-3xl font-bold text-sky-900">
                Rs. {optimalStrategy.conservativePrice ?? optimalStrategy.alternativePrice ?? optimalStrategy.optimalSellingPrice}
              </p>
              <p className="mt-1 text-sm text-sky-700">
                {optimalStrategy.conservativeProfitPercent ?? optimalStrategy.expectedProfitPercent}% estimated return
              </p>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Risk score: {optimalStrategy.riskScore ?? 'N/A'}/100
            </p>
          </div>
        </section>
      )}

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{predictions.length}-day {cropName} forecast</h3>
            <p className="text-sm text-slate-500">Switch between projected prices and model confidence.</p>
          </div>

          <div className="inline-flex rounded-2xl bg-slate-100 p-1">
            <button
              onClick={() => setSelectedMetric('price')}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                selectedMetric === 'price' ? 'bg-emerald-600 text-white' : 'text-slate-600'
              }`}
            >
              Price trend
            </button>
            <button
              onClick={() => setSelectedMetric('confidence')}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                selectedMetric === 'confidence' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              Confidence
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl bg-slate-50 p-4">
          <div className="flex min-w-[720px] items-end gap-3" style={{ minHeight: '280px' }}>
            {predictions.map((prediction) => (
              <div key={prediction.date} className="flex flex-1 flex-col items-center">
                <div className="flex h-[250px] w-full items-end justify-center">
                  <div
                    className={`w-full max-w-10 rounded-t-2xl transition hover:opacity-90 ${
                      selectedMetric === 'price'
                        ? 'bg-gradient-to-t from-emerald-500 to-lime-300'
                        : 'bg-gradient-to-t from-sky-600 to-cyan-300'
                    }`}
                    style={{ height: `${getBarHeight(prediction)}px` }}
                    title={
                      selectedMetric === 'price'
                        ? `Rs. ${prediction.predictedPrice} on ${prediction.date}`
                        : `${prediction.confidenceScore}% confidence on ${prediction.date}`
                    }
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">{prediction.date.slice(5)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Predicted price</th>
                <th className="px-3 py-3 font-semibold">Confidence</th>
                <th className="px-3 py-3 font-semibold">Trend</th>
                <th className="px-3 py-3 font-semibold">Volatility</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((prediction) => (
                <tr key={`row-${prediction.date}`} className="border-b border-slate-100">
                  <td className="px-3 py-3 text-slate-700">{prediction.date}</td>
                  <td className="px-3 py-3 font-semibold text-slate-900">Rs. {prediction.predictedPrice}</td>
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
                      {prediction.confidenceScore}%
                    </span>
                  </td>
                  <td className={`px-3 py-3 font-semibold ${getTrendColor(prediction.trendDirection)}`}>
                    <span className="inline-flex items-center">
                      {getTrendIcon(prediction.trendDirection)}
                      {prediction.trendDirection}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{prediction.volatility.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default PricePredictionChart;
