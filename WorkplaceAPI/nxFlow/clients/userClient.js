// UserClient.js
import { TransactionFactory } from '../factories/transactionFactory.js';
import { Helpers } from '../utils/helpers.js';
import { loadEnvironment } from '../utils/loadEnvironment.js'; // Updated import
import { v4 as uuidv4 } from 'uuid'; // For traceID

const ENV = loadEnvironment(process.env.ENV || "qa_token");

export class UserClient {
  constructor(request, token) {
    this.request = request;   // Playwright APIRequestContext
    this.token = token;
  }

  // -----------------------------
  // Step 1: Validation
  // -----------------------------
  async validation(payload = null) {
    const body = payload || TransactionFactory.createTransactionPayload();

    console.log("Validation Payload:", JSON.stringify(body, null, 2));

    const response = await this.request.post(ENV.BASE_URL, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'sag-correlation-id': Helpers.generateGUID(),
        'channel': 'H2H-API',          // Replace if your channel is different
        'traceID': uuidv4(),       // Unique UUID per request
      },
      data: body
    });

    const responseBody = await response.json();
    console.log("API Validation Response Status:", response.status());
    console.log("API Validation Response Body:", JSON.stringify(responseBody, null, 2));

    return response;
  }

  // -----------------------------
  // Step 2: Load Created
  // -----------------------------
  async loadCreatedSalary(body) {
    if (!ENV.LOAD_CREATED_URL) {
      throw new Error('ENV.LOAD_CREATED_URL is not defined');
    }

    console.log('Load Created Body:', JSON.stringify(body, null, 2));

    return this.request.post(ENV.LOAD_CREATED_URL, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'sag-correlation-id': Helpers.generateGUID(),
        'channel': 'H2H-API',
        'traceID': uuidv4(),
      },
      data: body
    });
  }

  // -----------------------------
  // Step 3: Processed To Bank
  // -----------------------------
  async processedToBankSalary(body) {
    if (!ENV.PROCESSED_TO_BANK_URL) {
      throw new Error('ENV.PROCESSED_TO_BANK_URL is not defined');
    }

    console.log('Processed To Bank Body:', JSON.stringify(body, null, 2));

    return this.request.post(ENV.PROCESSED_TO_BANK_URL, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'sag-correlation-id': Helpers.generateGUID(),
        'channel': 'H2H-API',
        'traceID': uuidv4(),
      },
      data: body
    });
  }

  // -----------------------------
  // Step 4: Cashed
  // -----------------------------
  async cashedSalary(body) {
    if (!ENV.CASHED_URL) {
      throw new Error('ENV.CASHED_URL is not defined');
    }

    console.log('Cashed Body:', JSON.stringify(body, null, 2));

    return this.request.post(ENV.CASHED_URL, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'sag-correlation-id': Helpers.generateGUID(),
        'channel': 'H2H-API',
        'traceID': uuidv4(),
      },
      data: body
    });
  }
}