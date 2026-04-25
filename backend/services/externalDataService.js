import CommodityPriceApiService from './commodityPriceApiService.js';
import WeatherApiService from './weatherApiService.js';

export class ExternalDataService {
  static async getGovernmentPriceData(commodity, state, district) {
    const result = await CommodityPriceApiService.getCommodityPriceData({
      commodity,
      state,
      district,
      limit: 30
    });
    return result.records;
  }

  static async getLatestGovernmentModalPrice(commodity, state, district) {
    return CommodityPriceApiService.getLatestCommodityPrice({
      commodity,
      state,
      district,
      limit: 30
    });
  }

  static async getWeatherData(location) {
    return WeatherApiService.getWeatherData(location);
  }
}

export default ExternalDataService;
