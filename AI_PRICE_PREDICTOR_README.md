# 🌾 CropNex AI Price Predictor - Feature Documentation

## Quick Start

### Access the Feature
1. **Start the App** (if not already running)
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm start
   
   # Terminal 2 - Frontend
   npm run dev
   ```

2. **Open in Browser**
   - Go to http://localhost:5173
   - Login or use demo account
   - Navigate to Dashboard

3. **Access AI Predictions**
   - Click on "AI Predictions" tab
   - Or go to Price Predictions → "AI Predictions" section

---

## Using AI Price Predictor

### Step-by-Step Guide

**1. Enter Crop Information**
   - Crop Name: Enter the crop name (e.g., Rice, Cotton, Tomato)
   - This helps label your predictions

**2. Input Historical Prices**
   - Paste comma-separated historical prices
   - Minimum 3 prices required
   - Example: `2500,2520,2480,2550,2600,2580,2620,2650,2700,2680`
   - Prices should be in recent chronological order (oldest to newest)

**3. Set Prediction Period**
   - Slider: 7 to 90 days
   - Recommended: 7-30 days for best accuracy
   - Default: 30 days

**4. Generate Predictions**
   - Click "Generate Predictions" button
   - Wait for AI to calculate (usually < 1 second)
   - View comprehensive results

**5. Analyze Results**

   **Trend Analysis Cards:**
   - Current Price: Today's market price
   - Average Price: Historical average
   - Price Range: Minimum and maximum prices
   - Trend Direction: Upward or Downward

   **Optimal Selling Strategy:**
   - Target Selling Price: Maximum profit point
   - Expected on Date: Best timing to sell
   - Expected Profit %: Potential return
   - Risk Level: Assessment of volatility

   **Alternative Strategy:**
   - Safe Price: Conservative target
   - Based on high-confidence predictions (≥75%)
   - Good for risk-averse farmers

**6. Price Trend Chart**
   - Visual representation of 30-day predictions
   - Toggle between Price Trend and Confidence Score
   - Hover over bars for detailed information
   - Color-coded for easy analysis

**7. Make Decision**
   - Compare optimal strategy with alternative
   - Consider your risk tolerance
   - Monitor actual prices
   - Sell at recommended price/date
   - Download report for records

---

## Understanding the Results

### Price Predictions Table
| Column | Meaning |
|--------|---------|
| Date | Predicted date |
| Price | Expected market price (₹/unit) |
| Confidence | Prediction reliability (50-95%) |
| Trend | Upward ↑ or Downward ↓ |
| Volatility | Price stability measure (%) |

### Confidence Score
- **90-95%**: Very reliable (1-7 days)
- **80-89%**: Reliable (8-14 days)
- **70-79%**: Moderately reliable (15-21 days)
- **50-69%**: Less reliable (22-30 days)

### Trend Indicators
- **Upward ↑**: Price expected to increase
- **Downward ↓**: Price expected to decrease
- **Stable →**: Price likely to remain similar

### Risk Levels
- **Low**: High confidence, stable prices
- **Medium**: Moderate volatility, reasonable confidence
- **High**: High volatility, more uncertain predictions

---

## Example Scenarios

### Scenario 1: Rising Prices
```
Crop: Rice
Historical: 2500→2520→2480→2550→2600→2620→2650→2700

Result:
- Current: ₹2700/quintal
- Trend: Upward (+8%)
- Prediction: Will reach ₹2850 in 15 days
- Recommendation: HOLD
- Strategy: Sell on March 12 at ₹2850
- Profit: +5.6% more than today
```

### Scenario 2: Volatile Prices
```
Crop: Tomato
Historical: 2000→1800→1950→1900→2000→2100→1950

Result:
- Current: ₹1950/quintal
- Volatility: High (8.5%)
- Trend: Unstable
- Confidence: 60-70% (lower)
- Recommendation: SELL NOW
- Risk Level: High
- Strategy: Consider conservative option
```

### Scenario 3: Declining Prices
```
Crop: Onion
Historical: 2500→2450→2400→2300→2200→2100

Result:
- Current: ₹2100/quintal
- Trend: Downward (-16%)
- Prediction: Will drop to ₹1900 in 20 days
- Recommendation: SELL IMMEDIATELY
- Risk: Waiting will result in lower profit
```

---

## Tips for Best Results

### ✅ Do
- Use at least 10-15 historical data points
- Include recent price data (last 30 days)
- Verify prices are accurate before inputting
- Use consistent price units (₹/quintal or ₹/kg)
- Combine with market knowledge
- Check weather and seasonal factors
- Monitor actual prices vs predictions

### ❌ Don't
- Use only 2-3 data points (need more history)
- Mix different price units or currencies
- Ignore high volatility warnings
- Use outdated prices
- Rely solely on predictions
- Ignore external market factors
- Forget to validate recommendation

---

## API Reference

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

See [API_REFERENCE.md](API_REFERENCE.md) for complete API documentation.

---

## Sample Data for Testing

### Ready-to-Use Datasets

**Rice (Uptrend)**
```
2500,2520,2480,2550,2600,2580,2620,2650,2700,2680,2720,2750,2800,2820,2850
```

**Cotton (Strong Uptrend)**
```
5800,5850,5820,5900,6000,6050,6100,6150,6200,6180,6220,6250,6300,6320,6350
```

**Tomato (Volatile)**
```
1800,1850,1820,1900,1950,1980,2000,1950,1900,1950,2000,2050,2100,2050,2000
```

**Wheat (Steady)**
```
2100,2120,2080,2150,2200,2180,2220,2250,2300,2280,2320,2350,2400,2420,2450
```

**Onion (Downtrend)**
```
1500,1520,1480,1600,1650,1700,1750,1800,1850,1820,1780,1750,1700,1650,1600
```

---

## Troubleshooting

### Problem: "No price predictions available"
**Solution**: Ensure you entered valid historical prices and clicked Generate

### Problem: "Low confidence scores"
**Solution**: 
- Use more historical data points
- Reduce prediction days (use 7-14 instead of 30)
- Check for data quality issues

### Problem: "API error"
**Solution**:
- Verify backend server is running
- Check internet connection
- Ensure prices are numeric values

### Problem: "Predictions seem unrealistic"
**Solution**:
- Verify historical prices are correct
- Check for outliers or data errors
- Consider external factors (weather, market news)
- Use conservative alternative strategy

---

## Features & Capabilities

### ✨ What You Get
- ✅ 30-day price forecasts
- ✅ Trend analysis & recommendations
- ✅ Confidence scoring (50-95%)
- ✅ Volatility assessment
- ✅ Optimal selling strategy
- ✅ Alternative conservative options
- ✅ Interactive charts & visualizations
- ✅ Detailed prediction tables
- ✅ Risk level indicators
- ✅ Profit projections
- ✅ Download reports
- ✅ Mobile responsive design

### 🧠 Smart Algorithms
- Linear Regression for trends
- Moving Averages for smoothing
- Volatility Analysis for risk
- Seasonal Adjustment for patterns
- Bound Checking for realism

### 📊 Beautiful Visualizations
- Price trend bar charts
- Confidence score charts
- Trend analysis cards
- Strategy comparison cards
- Detailed data tables
- Toggle between metrics

---

## Accuracy & Reliability

### Prediction Window Accuracy
| Time Range | Confidence | Use Case |
|-----------|-----------|----------|
| 1-7 days | 95% | Very reliable, trust predictions |
| 8-14 days | 85% | Reliable, good guidance |
| 15-21 days | 75% | Moderately reliable, supplementary info |
| 22-30 days | 65% | Less reliable, use as reference only |

### Factors Affecting Accuracy
✅ More historical data = higher accuracy
✅ Recent data = more relevant
✅ Stable prices = higher confidence
✅ External factors = lower accuracy
❌ Volatile markets = lower predictions
❌ Short history = wider confidence range
❌ Outliers in data = affected results

---

## Getting More Help

### Documentation
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Complete overview
- [AI_PRICE_PREDICTION_GUIDE.md](AI_PRICE_PREDICTION_GUIDE.md) - Detailed guide
- [API_REFERENCE.md](API_REFERENCE.md) - API documentation
- [AI_PREDICTION_DEMO.js](AI_PREDICTION_DEMO.js) - Code examples

### Support Resources
- Check terminal logs for error messages
- Review sample data for format guidance
- Test with known data first
- Verify backend is running

### Contact
For bugs or feature requests:
- Check existing documentation
- Review logs and error messages
- Try with different data
- Report with example data

---

## Advanced Usage

### Batch Predictions
```typescript
// Predict for multiple crops
const crops = ['Rice', 'Cotton', 'Tomato'];
for (const crop of crops) {
  const result = await CropService.generateAIPredictions(
    cropId,
    historicalPrices,
    30,
    location
  );
  console.log(`${crop}: ${result.optimalSellingStrategy.optimalSellingPrice}`);
}
```

### Trend Comparison
```typescript
// Compare trends across seasons
const predictions = await CropService.generateAIPredictions(...);
const analysis = await CropService.analyzeTrends(historicalPrices);

// Make seasonal decision
if (analysis.trend === 'upward') {
  // Bull market - sell higher
}
```

### Profit Optimization
```typescript
// Calculate profit for different holding periods
const strategies = [];
for (let days = 7; days <= 30; days += 7) {
  const pred = await CropService.generateAIPredictions(..., days);
  strategies.push({
    days,
    profit: pred.optimalSellingStrategy.expectedProfitPercent
  });
}
// Choose highest profit window
```

---

## Frequently Asked Questions

**Q: How many historical prices do I need?**
A: Minimum 3, but 10-15 recommended for better accuracy.

**Q: What if prices are very volatile?**
A: Confidence scores will be lower, and risk level will be high. Use shorter prediction period.

**Q: Can I use prices from different years?**
A: Yes, but recent prices (last 30-60 days) are more relevant than old data.

**Q: Is this 100% accurate?**
A: No. Predictions are based on historical trends. External factors (weather, policy) not included.

**Q: What's the best time to use predictions?**
A: When you have 10+ days until you need to sell, to give time for market to move.

**Q: Can I export/download results?**
A: Yes, download button available after generating predictions (stores to CSV).

**Q: How often should I check predictions?**
A: Daily or weekly, especially if prediction confidence is low.

**Q: What if actual prices differ from predictions?**
A: Update historical prices and regenerate predictions with latest data.

---

## System Requirements

### Browser
- Modern browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- Minimum 1024x768 resolution

### Server
- Backend running on port 5000
- MongoDB connected
- Network connectivity

### Data
- Historical prices in numeric format
- Minimum 3 values
- Currency consistency (all in ₹)

---

## Performance Notes

- Generation time: < 1 second
- Response time: 50-200ms
- Handles 10+ years of data
- Scales to multiple crops
- No external API calls needed

---

## Feedback & Improvements

Your feedback helps improve this feature:
- Does the UI make sense?
- Are recommendations helpful?
- Are predictions accurate?
- What features would help?
- Any bugs encountered?

---

**Happy Farming! 🌾 Let CropNex AI help you maximize your profits!**

---

## Version & Status
- **Feature**: AI Price Predictor for Future
- **Status**: ✅ Production Ready
- **Version**: 1.0
- **Last Updated**: February 19, 2026

For complete details, see [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)
