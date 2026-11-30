/**
 * VietcomBank Payment Integration
 * Project: SMT TECH AI Pro
 *
 * This module provides a simple wrapper to interact with VietcomBank's
 * online payment gateway. It supports:
 *   - Creating a payment request URL
 *   - Verifying the payment response signature
 *   - Converting the gateway response to a unified format used by the
 *     application.
 *
 * NOTE:
 *   - The actual endpoint URLs and cryptographic keys should be provided
 *     via environment variables or a secure configuration service.
 *   - This implementation uses `axios` for HTTP calls and `crypto` for
 *     HMAC‑SHA256 signature verification.
 */

const crypto = require('crypto');
const querystring = require('querystring');
const axios = require('axios');

/**
 * Configuration (replace with your secure config source)
 */
const VCB_CONFIG = {
  // Base URL of VietcomBank payment gateway (sandbox or production)
  gatewayUrl: process.env.VCB_GATEWAY_URL || 'https://sandbox.vietcombank.com.vn/payment',
  // Merchant code assigned by VietcomBank
  merchantId: process.env.VCB_MERCHANT_ID || '',
  // Secret key used for HMAC signature generation/verification
  secretKey: process.env.VCB_SECRET_KEY || '',
  // Return URL where VCB will redirect after payment
  returnUrl: process.env.VCB_RETURN_URL || '',
  // Notify URL for server‑to‑server callback (optional)
  notifyUrl: process.env.VCB_NOTIFY_URL || '',
  // Currency (VND is default)
  currency: 'VND',
};

/**
 * Helper: generate HMAC‑SHA256 signature
 * @param {Object} params - Key/value pairs to be signed (sorted alphabetically)
 * @returns {string} Hex‑encoded signature
 */
function generateSignature(params) {
  const sortedKeys = Object.keys(params).sort();
  const dataString = sortedKeys.map(key => `${key}=${params[key]}`).join('&');
  return crypto.createHmac('sha256', VCB_CONFIG.secretKey).update(dataString).digest('hex');
}

/**
 * Helper: verify HMAC‑SHA256 signature from VCB response
 * @param {Object} responseParams - All query parameters received from VCB
 * @returns {boolean}
 */
function verifySignature(responseParams) {
  const { signature, ...rest } = responseParams; // signature field name may differ; adjust if needed
  const expected = generateSignature(rest);
  return expected === signature;
}

/**
 * Build a payment request URL.
 *
 * @param {Object} options
 * @param {string} options.orderId      Unique order identifier in your system
 * @param {number} options.amount       Amount in VND (integer)
 * @param {string} [options.description] Optional description shown to the payer
 * @returns {string} Full URL that the frontend should redirect the user to
 */
function buildPaymentUrl({ orderId, amount, description = '' }) {
  if (!VCB_CONFIG.merchantId || !VCB_CONFIG.secretKey) {
    throw new Error('VietcomBank configuration is incomplete.');
  }

  const params = {
    version: '1.0',
    merchant_id: VCB_CONFIG.merchantId,
    order_id: orderId,
    amount: amount.toString(),
    currency: VCB_CONFIG.currency,
    return_url: VCB_CONFIG.returnUrl,
    notify_url: VCB_CONFIG.notifyUrl,
    description,
    timestamp: Date.now(),
  };

  // Generate signature and attach
  params.signature = generateSignature(params);

  const query = querystring.stringify(params);
  return `${VCB_CONFIG.gatewayUrl}?${query}`;
}

/**
 * Process the callback (GET) from VietcomBank after the payer finishes.
 *
 * @param {Object} queryParams - Express.js `req.query` (or equivalent)
 * @returns {Object} Normalized result:
 *   {
 *     success: boolean,
 *     orderId: string,
 *     amount: number,
 *     transactionId: string,
 *     raw: Object   // original VCB payload
 *   }
 */
function handleReturnCallback(queryParams) {
  const isValid = verifySignature(queryParams);
  const result = {
    success: false,
    orderId: queryParams.order_id || '',
    amount: Number(queryParams.amount) || 0,
    transactionId: queryParams.transaction_id || '',
    raw: queryParams,
  };

  if (!isValid) {
    result.error = 'Invalid signature';
    return result;
  }

  // VCB typically sends a `status` field (e.g., "00" = success)
  if (queryParams.status === '00') {
    result.success = true;
  } else {
    result.error = `Payment failed with status ${queryParams.status}`;
  }

  return result;
}

/**
 * Optional: Server‑to‑server notification handler.
 * This is similar to `handleReturnCallback` but usually receives a POST body.
 *
 * @param {Object} bodyParams - Express.js `req.body` (or equivalent)
 * @returns {Object} Same shape as `handleReturnCallback`
 */
function handleNotifyCallback(bodyParams) {
  // VietcomBank may send JSON or form‑urlencoded; adapt as needed.
  return handleReturnCallback(bodyParams);
}

/**
 * Example usage with Express.js
 *
 * const express = require('express');
 * const router = express.Router();
 *
 * // 1️⃣ Redirect user to VCB payment page
 * router.get('/pay/:orderId', async (req, res) => {
 *   const order = await OrderModel.findById(req.params.orderId);
 *   const paymentUrl = buildPaymentUrl({
 *     orderId: order.id,
 *     amount: order.totalAmount,
 *     description: `Payment for order #${order.id}`,
 *   });
 *   res.redirect(paymentUrl);
 * });
 *
 * // 2️⃣ Return URL (user redirected back)
 * router.get('/vcb/return', (req, res) => {
 *   const result = handleReturnCallback(req.query);
 *   if (result.success) {
 *     // Update order status, show success page, etc.
 *     res.send('Payment successful! Thank you.');
 *   } else {
 *     res.send(`Payment error: ${result.error || 'unknown'}`);
 *   }
 * });
 *
 * // 3️⃣ Notify URL (optional, for async confirmation)
 * router.post('/vcb/notify', express.urlencoded({ extended: false }), (req, res) => {
 *   const result = handleNotifyCallback(req.body);
 *   // Respond with 200 OK so VCB knows we received it
 *   res.status(200).send('OK');
 *   // Process result asynchronously (e.g., update DB)
 * });
 *
 * module.exports = router;
 */

module.exports = {
  buildPaymentUrl,
  handleReturnCallback,
  handleNotifyCallback,
  // Export helpers for unit‑testing if needed
  _internal: {
    generateSignature,
    verifySignature,
  },
};
