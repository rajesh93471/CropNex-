# AI Price Prediction API Reference

## Base URL
```
http://localhost:5000/api/crops
```

## Endpoints

### 1. Generate AI Price Predictions
Generate future price predictions based on historical data.

**Endpoint:** `POST /predictions/generate`

**Request Body:**
```json
{
  "cropId": "507f1f77bcf86cd799439011",
  "historicalPrices": [2500, 2520, 2480, 2550, 2600, 2580, 2620, 2650, 2700, 2680],
  "daysAhead": 30,
  "location": "Andhra Pradesh"
}
```

**Response:**
```json
{
  "message": "AI predictions generated successfully",
  "predictions": [
    {
      "day": 1,
      "date": "2026-02-20",
      "predictedPrice": 2725.45,
      "confidenceScore": 94,
      "trendDirection": "upward",
      "volatility": 3.25
    },
    {
      "day": 2,
      "date": "2026-02-21",
      "predictedPrice": 2738.92,
      "confidenceScore": 93,
      "trendDirection": "upward",
      "volatility": 3.25
    }
    // ... 28 more predictions
  ],
  "trendAnalysis": {
    "currentPrice": 2680,
    "averagePrice": 2580.5,
    "minPrice": 2480,
    "maxPrice": 2700,
    "volatility": 84.45,
    "trend": "upward",
    "priceChangePercent": 7.19,
    "recommendation": "HOLD/SELL - Consider taking profits"
  },
  "optimalSellingStrategy": {
    "optimalSellingPrice": 2850.25,
    "optimalSellingDate": "2026-03-12",
    "expectedProfitPercent": 6.34,
    "alternativePrice": 2780,
    "riskLevel": "Medium"
  },
  "savedCount": 30
}
```

**Status Codes:**
- `201` - Predictions generated successfully
- `400` - Missing required fields (cropId, historicalPrices with min 3 values)
- `404` - Crop not found
- `500` - Server error

---

### 2. Analyze Price Trends
Analyze historical prices and get trend insights.

**Endpoint:** `POST /predictions/analyze`

**Request Body:**
```json
{
  "historicalPrices": [2500, 2520, 2480, 2550, 2600, 2580, 2620, 2650, 2700, 2680]
}
```

**Response:**
```json
{
  "message": "Trend analysis completed",
  "analysis": {
    "currentPrice": 2680,
    "averagePrice": 2580.5,
    "minPrice": 2480,
    "maxPrice": 2700,
    "priceRange": 220,
    "volatility": 84.45,
    "trend": "upward",
    "priceChangePercent": 7.19,
    "recommendation": "HOLD - Wait for better prices"
  }
}
```

**Status Codes:**
- `200` - Analysis completed successfully
- `400` - At least 2 historical prices required
- `500` - Server error

---

### 3. Calculate Optimal Selling Price
Determine the best price point and timing to sell.

**Endpoint:** `POST /predictions/optimal-price`

**Request Body:**
```json
{
  "predictions": [
    {
      "day": 1,
      "date": "2026-02-20",
      "predictedPrice": 2725.45,
      "confidenceScore": 94,
      "trendDirection": "upward",
      "volatility": 3.25
    },
    // ... more predictions
  ],
  "currentHoldingPrice": 2650
}
```

**Response:**
```json
{
  "message": "Optimal selling strategy calculated",
  "strategy": {
    "optimalSellingPrice": 2850.25,
    "optimalSellingDate": "2026-03-12",
    "expectedProfitPercent": 7.58,
    "alternativePrice": 2780.50,
    "riskLevel": "Low"
  }
}
```

**Status Codes:**
- `200` - Strategy calculated successfully
- `400` - Predictions array required
- `500` - Server error

---

## Trends Reference

### Trend Values
- `"upward"` - Price trend is increasing
- `"downward"` - Price trend is decreasing
- `"stable"` - Price trend is relatively unchanged

### Risk Levels
- `"Low"` - Volatility < 10%, high confidence predictions
- `"Medium"` - Volatility 10-15%, moderate confidence
- `"High"` - Volatility > 15%, lower confidence

### Recommendations
- `"BUY"` - Price expected to rise from current low
- `"SELL"` - Price expected to fall from current high
- `"HOLD"` - Current condition favors waiting

---

## Example Usage (cURL)

### Generate Predictions
```bash
curl -X POST http://localhost:5000/api/crops/predictions/generate \
  -H "Content-Type: application/json" \
  -d '{
    "cropId": "507f1f77bcf86cd799439011",
    "historicalPrices": [2500, 2520, 2480, 2550, 2600],
    "daysAhead": 30,
    "location": "Andhra Pradesh"
  }'
```

### Analyze Trends
```bash
curl -X POST http://localhost:5000/api/crops/predictions/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "historicalPrices": [2500, 2520, 2480, 2550, 2600]
  }'
```

### Calculate Optimal Price
```bash
curl -X POST http://localhost:5000/api/crops/predictions/optimal-price \
  -H "Content-Type: application/json" \
  -d '{
    "predictions": [{"day": 1, "date": "2026-02-20", "predictedPrice": 2725.45, "confidenceScore": 94, "trendDirection": "upward", "volatility": 3.25}],
    "currentHoldingPrice": 2650
  }'
```

---

## Implementation Notes

### Input Validation
- `historicalPrices`: Array of positive numbers, minimum 2-3 values
- `daysAhead`: 7-90 days recommended (default: 30)
- `cropId`: Valid MongoDB ObjectId
- `location`: Optional string field

### Response Format
- All responses include a `message` field
- Numeric values are rounded to 2 decimal places
- Dates are in ISO 8601 format (YYYY-MM-DD)
- Scores are percentages (0-100)

### Performance
- Average response time: 50-200ms
- Handles up to 10+ years of historical data
- No external API calls required
- Stateless operations (reproducible results)

### Error Handling
- Invalid input returns 400 status with error message
- Missing crop returns 404 status
- Server errors return 500 status with error details

---

## Integration Example (TypeScript/JavaScript)

```typescript
// Using the frontend service
import { CropService } from './services/cropService';

async function getPricePredictions() {
  try {
    const result = await CropService.generateAIPredictions(
      'rice-crop-id',
      [2500, 2520, 2480, 2550, 2600, 2580, 2620, 2650, 2700, 2680],
      30,
      'Andhra Pradesh'
    );

    console.log('Predictions:', result.predictions);
    console.log('Trends:', result.trendAnalysis);
    console.log('Strategy:', result.optimalSellingStrategy);
  } catch (error) {
    console.error('Failed to get predictions:', error);
  }
}
```

---

## Limitations & Future Enhancements

### Current Limitations
- Based on historical price data only
- Does not account for external factors (weather, market events)
- Confidence decreases with prediction distance
- Maximum 90-day prediction window

### Planned Enhancements
- Integration with real-time government price feeds
- Weather data integration for better accuracy
- Market sentiment analysis
- Multi-factor ML models (ARIMA, Prophet)
- Ensemble predictions for higher accuracy
- Real-time alerts and notifications

---

**Last Updated**: February 2026
**Version**: 1.0
**Status**: Production Ready ✅
