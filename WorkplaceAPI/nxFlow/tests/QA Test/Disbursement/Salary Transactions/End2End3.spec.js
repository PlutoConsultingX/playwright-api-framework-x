// import { test, expect } from "../../../../fixtures/tokenFixture.js";
// import { UserClient } from "../../../../clients/userClient.js";
// import { TransactionFactory } from "../../../../factories/transactionFactory.js";
// import { DbClient } from "../../../../db/dbClient.js";
// import { transactionQueries } from "../../../../db/Queries/TransactionQueries.js";
// import { loadCreatedQuery3 } from "../../../../db/Queries/LoadCreatedQuery3.js";

// const dbClient = new DbClient();

// // 🔁 Shared state INSIDE this spec only
// let transactionId: string | undefined;
// let senderMessageId: string | undefined;
// let correlationId: string | undefined;
// let nativeTransactionId: string | undefined;

// let cbTransactionId: string | undefined;
// let cbNativeTransactionId: string | undefined;
// let cbSenderMessageId: string | undefined;

// let shouldFireLoadCreated = false;

// test.describe.serial("Salary Transaction Workflow", () => {

//   test("Step 1: Validate Transaction + Check callback_data", async ({ request, token }) => {
//     const userClient = new UserClient(request, token);

//     const payload = TransactionFactory.createTransactionPayload();
//     const response = await userClient.validation(payload);
//     const body = await response.json();

//     expect(response.ok()).toBeTruthy();
//     correlationId = body.clientCorrelationID;
//     expect(correlationId).toBeDefined();

//     const maxRetries = 15;
//     const delayMs = 1800;

//     for (let i = 0; i < maxRetries; i++) {
//       const dbResult = await dbClient.query(
//         transactionQueries.getSalaryTransactionFailedSAGResponse,
//         [correlationId]
//       );

//       if (dbResult.length > 0) {
//         transactionId = dbResult[0].transactionIDSAGReqPayload;
//         senderMessageId = dbResult[0].senderID;

//         const callbackData = dbResult[0].callback_data;

//         // 🔑 Decision point
//         if (!callbackData) {
//           console.warn("callback_data is NULL → Load Created must be fired");
//           shouldFireLoadCreated = true;
//         } else {
//           console.log("callback_data found → extracting");
//           const parsed = JSON.parse(callbackData);

//           cbSenderMessageId = parsed.isInfo.senderMessageId;
//           cbTransactionId =
//             parsed.responseDetail.transactions[0].transactionId;
//           cbNativeTransactionId =
//             parsed.responseDetail.transactions[0].nativeTransactionId;
//         }
//         break;
//       }

//       await new Promise(res => setTimeout(res, delayMs));
//     }

//     expect(transactionId).toBeDefined();
//     expect(senderMessageId).toBeDefined();
//   });

//   test("Step 2: Load Created Transaction (only if needed)", async ({ request, token }) => {
//     if (!shouldFireLoadCreated) {
//       test.skip(true, "callback_data already exists — skipping Load Created");
//     }

//     const userClient = new UserClient(request, token);

//     const randomMiddle = Math.floor(Math.random() * (170 - 151 + 1) + 151);
//     const middlePadded = String(randomMiddle).padStart(9, "0");
//     nativeTransactionId = `P926-EF-${middlePadded}-00000100`;

//     const payload = TransactionFactory.loadCreatedSalaryPayload({
//       transactionId: transactionId!,
//       senderMessageId: senderMessageId!,
//       nativeTransactionId,
//       correlationId: correlationId!,
//     });

//     const response = await userClient.loadCreatedSalary(payload);
//     expect(response.status()).toBe(200);

//     // ⏳ Wait for callback_data to be written
//     const maxRetries = 6;
//     const delayMs = 2000;

//     for (let i = 0; i < maxRetries; i++) {
//       const dbResult = await dbClient.query(
//         loadCreatedQuery3.getSalaryTransactionFailedSAGResponsePostLoadCreatedMock,
//         [correlationId]
//       );

//       const row = dbResult.find(
//         r => typeof r.callback_data === "string" && r.callback_data.length > 0
//       );

//       if (row) {
//         const parsed = JSON.parse(row.callback_data);

//         cbSenderMessageId = parsed.isInfo.senderMessageId;
//         cbTransactionId =
//           parsed.responseDetail.transactions[0].transactionId;
//         cbNativeTransactionId =
//           parsed.responseDetail.transactions[0].nativeTransactionId;
//         break;
//       }

//       await new Promise(res => setTimeout(res, delayMs));
//     }

//     expect(cbTransactionId).toBeDefined();
//   });

//   test("Step 3: Processed to Bank Transaction", async ({ request, token }) => {
//     const userClient = new UserClient(request, token);

//     await new Promise(res => setTimeout(res, 15000));

//     const payload = TransactionFactory.processedToBankPayload({
//       transactionId: cbTransactionId!,
//       nativeTransactionId: cbNativeTransactionId!,
//       senderMessageId: cbSenderMessageId!,
//       correlationId: correlationId!,
//     });

//     const response = await userClient.processedToBankSalary(payload);
//     expect(response.status()).toBe(200);
//   });

//   test("Step 4: Cashed Transaction", async ({ request, token }) => {
//     const userClient = new UserClient(request, token);

//     await new Promise(res => setTimeout(res, 15000));

//     const payload = TransactionFactory.CashedPayload({
//       transactionId: cbTransactionId!,
//       nativeTransactionId: cbNativeTransactionId!,
//       senderMessageId: cbSenderMessageId!,
//       correlationId: correlationId!,
//     });

//     const response = await userClient.cashedSalary(payload);
//     expect(response.status()).toBe(200);
//   });
// });
