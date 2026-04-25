/**
 * AI Price Prediction Service
 * Uses simple ML algorithms to predict future crop prices
 * Based on historical trends, seasonality, and market factors
 */

// Simple Linear Regression for trend analysis
class LinearRegression {
  constructor(data) {
    this.data = data; // Array of {x, y} points
    this.n = data.length;
    this.calculateCoefficients();
  }

  calculateCoefficients() {
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

    for (let i = 0; i < this.n; i++) {
      const x = i;
      const y = this.data[i];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }

    const denominator = this.n * sumX2 - sumX * sumX;
    this.slope = (this.n * sumXY - sumX * sumY) / denominator;
    this.intercept = (sumY - this.slope * sumX) / this.n;
  }

  predict(x) {
    return this.slope * x + this.intercept;
  }
}

// Moving Average calculation
const calculateMovingAverage = (prices, period = 7) => {
  const result = [];
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      result.push(null);
    } else {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      result.push(sum / period);
    }
  }
  return result;
};

// Exponential Moving Average (more weight to recent data)
const calculateEMA = (prices, period = 7) => {
  const multiplier = 2 / (period + 1);
  let ema = prices[0];
  const result = [ema];

  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * multiplier + ema * (1 - multiplier);
    result.push(ema);
  }
  return result;
};

// Calculate volatility (standard deviation)
const calculateVolatility = (prices) => {
  const mean = prices.reduce((a, b) => a + b) / prices.length;
  const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
  return Math.sqrt(variance);
};

// Calculate seasonal adjustment
const calculateSeasonalAdjustment = (prices, period = 12) => {
  const seasonalIndices = [];
  const avgPrice = prices.reduce((a, b) => a + b) / prices.length;

  for (let i = 0; i < period; i++) {
    let sum = 0;
    let count = 0;
    for (let j = i; j < prices.length; j += period) {
      sum += prices[j];
      count++;
    }
    seasonalIndices.push((sum / count) / avgPrice);
  }

  return seasonalIndices;
};

export class AIPredictionService {
  /**
   * Generate price predictions for future dates
   * @param {Array} historicalPrices - Array of historical prices
   * @param {number} daysAhead - Number of days to predict ahead
   * @param {string} cropName - Name of crop for context
   * @returns {Array} Array of predicted prices with confidence scores
   */
  static predictPrices(historicalPrices, daysAhead = 30, cropName = 'Unknown') {
    if (!historicalPrices || historicalPrices.length < 3) {
      return [];
    }

    // Filter out invalid prices
    const validPrices = historicalPrices.filter(p => p > 0);
    if (validPrices.length < 3) {
      return [];
    }

    try {
      // Calculate trend using linear regression
      const regression = new LinearRegression(validPrices);
      
      // Calculate moving averages for smoothing
      const sma7 = calculateMovingAverage(validPrices, 7);
      const ema7 = calculateEMA(validPrices, 7);
      
      // Calculate volatility for confidence scoring
      const volatility = calculateVolatility(validPrices);
      const avgPrice = validPrices.reduce((a, b) => a + b) / validPrices.length;
      const volatilityPercent = (volatility / avgPrice) * 100;
      
      // Calculate seasonal patterns
      const seasonalIndices = calculateSeasonalAdjustment(validPrices);
      
      const predictions = [];
      const baseIndex = validPrices.length;

      for (let i = 1; i <= daysAhead; i++) {
        // Trend prediction using linear regression
        const trendPrice = regression.predict(baseIndex + i - 1);
        
        // Seasonal adjustment
        const seasonalFactor = seasonalIndices[(baseIndex + i - 1) % seasonalIndices.length];
        
        // Combine trend and seasonality
        let predictedPrice = trendPrice * seasonalFactor;
        
        // Add some smoothing with recent average
        const lastValidPrice = validPrices[validPrices.length - 1];
        const smoothingFactor = 0.7; // Weight trend more heavily
        predictedPrice = predictedPrice * smoothingFactor + lastValidPrice * (1 - smoothingFactor);
        
        // Ensure price stays within reasonable bounds (±30% of average)
        const lowerBound = avgPrice * 0.7;
        const upperBound = avgPrice * 1.3;
        predictedPrice = Math.max(lowerBound, Math.min(upperBound, predictedPrice));
        
        // Calculate confidence score
        // Higher confidence for near-term predictions, lower for far-term
        let confidence = 95 - (i * 1.5); // Decreases with days ahead
        
        // Adjust confidence based on volatility
        const volatilityAdjustment = volatilityPercent > 15 ? 10 : 0;
        confidence -= volatilityAdjustment;
        
        // Ensure confidence stays between 50-95%
        confidence = Math.max(50, Math.min(95, confidence));
        
        // Calculate date
        const predictionDate = new Date();
        predictionDate.setDate(predictionDate.getDate() + i);
        
        predictions.push({
          day: i,
          date: predictionDate.toISOString().split('T')[0],
          predictedPrice: Math.round(predictedPrice * 100) / 100,
          confidenceScore: Math.round(confidence),
          trendDirection: regression.slope > 0 ? 'upward' : 'downward',
          volatility: Math.round(volatilityPercent * 100) / 100
        });
      }

      return predictions;
    } catch (error) {
      console.error('Error in price prediction:', error);
      return [];
    }
  }

  /**
   * Analyze price trends and provide insights
   * @param {Array} historicalPrices - Array of historical prices
   * @returns {Object} Trend analysis with recommendations
   */
  static analyzeTrends(historicalPrices) {
    if (!historicalPrices || historicalPrices.length < 2) {
      return null;
    }

    try {
      const validPrices = historicalPrices.filter(p => p > 0);
      const regression = new LinearRegression(validPrices);
      
      const currentPrice = validPrices[validPrices.length - 1];
      const avgPrice = validPrices.reduce((a, b) => a + b) / validPrices.length;
      const minPrice = Math.min(...validPrices);
      const maxPrice = Math.max(...validPrices);
      const volatility = calculateVolatility(validPrices);
      
      // Calculate price change percentage
      const priceChangePercent = ((currentPrice - validPrices[0]) / validPrices[0]) * 100;
      
      // Determine trend
      let trend = 'stable';
      if (regression.slope > avgPrice * 0.01) trend = 'upward';
      else if (regression.slope < -avgPrice * 0.01) trend = 'downward';
      
      // Generate recommendation
      let recommendation = 'Hold';
      if (trend === 'upward' && currentPrice < avgPrice) {
        recommendation = 'BUY - Price expected to rise from current low';
      } else if (trend === 'downward' && currentPrice > avgPrice) {
        recommendation = 'SELL - Price expected to fall from current high';
      } else if (trend === 'upward') {
        recommendation = 'HOLD/SELL - Consider taking profits';
      } else if (trend === 'downward') {
        recommendation = 'HOLD - Wait for better prices';
      }

      return {
        currentPrice: Math.round(currentPrice * 100) / 100,
        averagePrice: Math.round(avgPrice * 100) / 100,
        minPrice: Math.round(minPrice * 100) / 100,
        maxPrice: Math.round(maxPrice * 100) / 100,
        priceRange: Math.round((maxPrice - minPrice) * 100) / 100,
        volatility: Math.round(volatility * 100) / 100,
        trend,
        priceChangePercent: Math.round(priceChangePercent * 100) / 100,
        recommendation
      };
    } catch (error) {
      console.error('Error in trend analysis:', error);
      return null;
    }
  }

  /**
   * Calculate optimal selling price based on predictions
   * @param {Array} predictions - Array of price predictions
   * @param {number} currentHoldingPrice - Current cost of the crop
   * @returns {Object} Selling strategy with optimal price
   */
  static calculateOptimalPrice(predictions, currentHoldingPrice = 0) {
    if (!predictions || predictions.length === 0) {
      return null;
    }

    try {
      // Find peak prediction
      const highestPrediction = predictions.reduce((max, curr) => 
        curr.predictedPrice > max.predictedPrice ? curr : max
      );
      
      // Find average high confidence predictions
      const highConfidencePredictions = predictions.filter(p => p.confidenceScore >= 75);
      const avgHighConfidencePrice = highConfidencePredictions.length > 0
        ? highConfidencePredictions.reduce((sum, p) => sum + p.predictedPrice, 0) / highConfidencePredictions.length
        : predictions[0].predictedPrice;

      // Calculate profit/loss potential
      const profitMargin = ((highestPrediction.predictedPrice - currentHoldingPrice) / currentHoldingPrice) * 100;

      return {
        optimalSellingPrice: Math.round(highestPrediction.predictedPrice * 100) / 100,
        optimalSellingDate: highestPrediction.date,
        expectedProfitPercent: Math.round(profitMargin * 100) / 100,
        alternativePrice: Math.round(avgHighConfidencePrice * 100) / 100,
        riskLevel: highestPrediction.volatility > 15 ? 'High' : highestPrediction.volatility > 10 ? 'Medium' : 'Low'
      };
    } catch (error) {
      console.error('Error calculating optimal price:', error);
      return null;
    }
  }
}

export default AIPredictionService;
