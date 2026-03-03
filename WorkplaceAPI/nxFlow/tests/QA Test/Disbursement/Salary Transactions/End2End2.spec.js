import { test, expect } from '../../../../fixtures/tokenFixture.js';
import { UserClient } from '../../../../clients/userClient.js';
import { TransactionFactory } from '../../../../factories/transactionFactory.js';
import { DbClient } from '../../../../db/dbClient.js';
import { transactionQueries } from '../../../../db/Queries/TransactionQueries.js';
import { loadCreatedQuery3 } from '../../../../db/Queries/LoadCreatedQuery3.js';
import { loadCreatedQuery2 } from '../../../../db/Queries/LoadCreatedQuery2.js';
import { CallbackDataMapper } from '../../../../utils/callbackDataMapper.js';
//import { loadEnvironment } from '../../../../utils/loadEnvironment.js';


// load environment
//loadEnvironment('qa');//

// 🔹 Initialize DB client
const dbClient = new DbClient();

// 🔁 Shared state INSIDE this spec
let transactionId;
let senderMessageId;
let correlationId;
let nativeTransactionId;
let responseCorrelationId;
let dbResult;

// Callback data fields
let cbTransactionId;
let cbNativeTransactionId;
let cbSenderMessageId;

test.describe.serial('Salary Transaction Workflow', () => {

  test('Step 1: Validate Transaction', async ({ request, token }) => {
    const userClient = new UserClient(request, token);

    const payload = TransactionFactory.createTransactionPayload();
    const response = await userClient.validation(payload);
    const body = await response.json();

    expect(response.ok()).toBeTruthy();
    expect(body).toHaveProperty('clientCorrelationID');

    responseCorrelationId = body.clientCorrelationID;
    correlationId = body.clientCorrelationID;

    console.log('CorrelationID from validation response:', responseCorrelationId);

    // ---------- DB Polling ----------
    const maxRetries = 15;
    const delayMs = 1800;

    for (let i = 0; i < maxRetries; i++) {
      const dbResult = await dbClient.query(
        transactionQueries.getSalaryTransactionFailedSAGResponse,
        [correlationId]
      );

      console.log(`DB Result validation (attempt ${i + 1}):`, JSON.stringify(dbResult, null, 2));

      if (dbResult.length > 0) {
        transactionId = dbResult[0].transactionIDSAGReqPayload;
        senderMessageId = dbResult[0].senderID;
        break;
      }

      console.log(`Waiting for DB record... (${i + 1}/${maxRetries})`);
      await new Promise(res => setTimeout(res, delayMs));
    }

    expect(transactionId).toBeDefined();
    expect(senderMessageId).toBeDefined();

    console.log('Database results after validation:', dbResult);
  });

  test('Step 2: Load Created Transaction', async ({ request, token }) => {
    const userClient = new UserClient(request, token);

    if (!transactionId || !senderMessageId || !correlationId) {
      throw new Error(
        `Missing Step 1 values:\ntransactionId=${transactionId}\nsenderMessageId=${senderMessageId}\ncorrelationId=${correlationId}`
      );
    }

    console.log('Step 2 using values from Step 1:', {
      transactionId,
      senderMessageId,
      correlationId,
    });

    // Poll DB for callback_data
    const maxRetries = 5;
    const delayMs = 2000;
    let callbackFound = false;

    for (let i = 0; i < maxRetries; i++) {
      const dbResult = await dbClient.query(
        loadCreatedQuery3.getSalaryTransactionFailedSAGResponsePostLoadCreatedMock,
        [correlationId]
      );

      console.log(`DB Poll (attempt ${i + 1}):`, JSON.stringify(dbResult, null, 2));

      const rowWithCallback = dbResult.find(
        row => typeof row.callback_data === 'string' && row.callback_data.length > 0
      );

      if (rowWithCallback) {
        try {
          const callbackDataJson = JSON.parse(rowWithCallback.callback_data);

          cbSenderMessageId = callbackDataJson.isInfo.senderMessageId;
          cbTransactionId = callbackDataJson.responseDetail.transactions[0].transactionId;
          cbNativeTransactionId = callbackDataJson.responseDetail.transactions[0].nativeTransactionId;

          console.log('Callback_data extracted fields:', {
            cbTransactionId,
            cbNativeTransactionId,
            cbSenderMessageId,
          });

          callbackFound = true;
          break;
        } catch (err) {
          throw new Error(`Failed to parse callback_data JSON or extract fields: ${err.message}`);
        }
      }

      console.log(`No callback_data yet — retrying in ${delayMs}ms`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }

    // Generate new nativeTransactionId if callback_data not found
    if (!callbackFound) {
      const randomMiddleNumber = Math.floor(Math.random() * (170 - 151 + 1) + 151);
      const middlePadded = String(randomMiddleNumber).padStart(9, '0');
      nativeTransactionId = `P926 -EF-${middlePadded}-00000100`;
      console.log('Generated new nativeTransactionId:', nativeTransactionId);
    } else {
      transactionId = cbTransactionId;
      nativeTransactionId = cbNativeTransactionId;
      senderMessageId = cbSenderMessageId;
    }

    const payload = TransactionFactory.loadCreatedSalaryPayload({
      transactionId,
      senderMessageId,
      nativeTransactionId,
      correlationId,
    });

    console.log('Load Created Payload:', JSON.stringify(payload, null, 2));
  });

  test('Step 3: Processed to Bank Transaction', async ({ request, token }) => {
    const userClient = new UserClient(request, token);

    await test.step('Wait 15 seconds for backend processing', async () => {
      await new Promise(resolve => setTimeout(resolve, 15000));
    });

    const payload = TransactionFactory.processedToBankPayload({
      transactionId: cbTransactionId,
      nativeTransactionId: cbNativeTransactionId,
      senderMessageId: cbSenderMessageId,
      correlationId,
    });

    console.log('Processed to Bank payload:', JSON.stringify(payload, null, 2));

    const response = await userClient.processedToBankSalary(payload);
    console.log('Processed to Bank URL:', response.url());
    console.log('Processed to Bank status:', response.status());
    const responseBody = await response.json();
    console.log('Processed to Bank response body:', JSON.stringify(responseBody, null, 2));

    expect(response.status()).toBe(200);
  });

  test('Step 4: Cashed Transaction', async ({ request, token }) => {
    const userClient = new UserClient(request, token);

    await test.step('Wait 15 seconds for backend processing', async () => {
      await new Promise(resolve => setTimeout(resolve, 15000));
    });

    const payload = TransactionFactory.CashedPayload({
      transactionId: cbTransactionId,
      nativeTransactionId: cbNativeTransactionId,
      senderMessageId: cbSenderMessageId,
      correlationId,
    });

    console.log('Cashed payload:', JSON.stringify(payload, null, 2));

    const response = await userClient.cashedSalary(payload);
    console.log('Cashed URL:', response.url());
    console.log('Cashed status:', response.status());
    const responseBody = await response.json();
    console.log('Cashed response body:', JSON.stringify(responseBody, null, 2));

    expect(response.status()).toBe(200);
  });

});