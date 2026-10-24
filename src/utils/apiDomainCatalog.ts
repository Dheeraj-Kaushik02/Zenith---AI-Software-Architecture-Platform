export interface ApiParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface DomainApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  tag: string;
  summary: string;
  authType: 'Bearer JWT' | 'API Key' | 'None' | 'OAuth2';
  requestHeaders: Record<string, string>;
  queryParams: ApiParam[];
  sampleRequestBody: Record<string, any>;
  sampleResponseStatus: number;
  sampleResponseBody: Record<string, any>;
  curlExample: string;
  jsSnippet: string;
  reactQuerySnippet: string;
  pythonSnippet: string;
}

export interface DomainApiCatalog {
  domainKey: string;
  domainTitle: string;
  baseUrl: string;
  endpoints: DomainApiEndpoint[];
}

// 1. VIDEO STREAMING & SOCIAL (Matches User Photos 1 & 2 Exactly)
export const VIDEO_STREAMING_APIS: DomainApiCatalog = {
  domainKey: 'video-streaming',
  domainTitle: 'Video Streaming & Content Delivery Platform',
  baseUrl: 'https://api.zenith.dev',
  endpoints: [
    {
      id: 'ep-vid-upload',
      method: 'POST',
      path: '/api/v1/videos/upload',
      tag: 'VIDEO MANAGEMENT & PLAYBACK',
      summary: 'Generate presigned S3 URL for video upload',
      authType: 'Bearer JWT',
      requestHeaders: {
        'Authorization': 'Bearer zenith_jwt_token_sample',
        'Content-Type': 'application/json',
        'X-Client-Version': '2.4.0'
      },
      queryParams: [
        { name: 'channel_id', type: 'UUID', required: true, description: 'Target creator channel' }
      ],
      sampleRequestBody: {
        cartId: 'cart_8921a',
        currency: 'INR',
        paymentMethod: 'pm_stripe_card'
      },
      sampleResponseStatus: 200,
      sampleResponseBody: {
        status: 'success',
        code: 200,
        message: 'Request processed cleanly by Zenith API engine for /api/v1/videos/upload',
        timestamp: '2026-08-15T08:58:27.149Z',
        data: {
          id: 'res_hvrwgbz',
          endpoint: '/api/v1/videos/upload',
          method: 'POST',
          authenticated: true,
          authHeader: 'Bearer zenith_jwt_token_sample...',
          result: 'Generate presigned S3 URL for video upload'
        }
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/videos/upload" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "4K Video Upload", "duration_seconds": 240}'`,
      jsSnippet: `const response = await fetch('https://api.zenith.dev/api/v1/videos/upload', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: '4K Video Upload',
    duration_seconds: 240
  })
});
const data = await response.json();`,
      reactQuerySnippet: `import { useMutation } from '@tanstack/react-query';

export function useUploadVideo() {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await axios.post('https://api.zenith.dev/api/v1/videos/upload', payload);
      return res.data;
    }
  });
}`,
      pythonSnippet: `import requests

url = "https://api.zenith.dev/api/v1/videos/upload"
headers = {
    "Authorization": "Bearer YOUR_JWT_TOKEN",
    "Content-Type": "application/json"
}
payload = {"title": "4K Video Upload", "duration_seconds": 240}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`
    },
    {
      id: 'ep-vid-manifest',
      method: 'GET',
      path: '/api/v1/videos/{id}/manifest',
      tag: 'VIDEO MANAGEMENT & PLAYBACK',
      summary: 'Fetch dynamic HLS m3u8 playlist manifest',
      authType: 'None',
      requestHeaders: {
        'Accept': 'application/x-mpegURL',
        'Cache-Control': 'no-cache'
      },
      queryParams: [
        { name: 'quality', type: 'string', required: false, description: 'Optional resolution cap (1080p, 720p)' }
      ],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: {
        status: 'success',
        video_id: 'v_8921a',
        hls_manifest_url: 'https://cdn.zenith.dev/hls/v_8921a/master.m3u8',
        renditions: [
          { resolution: '1080p', bitrate_kbps: 6000, uri: '1080p/playlist.m3u8' },
          { resolution: '720p', bitrate_kbps: 2800, uri: '720p/playlist.m3u8' },
          { resolution: '480p', bitrate_kbps: 1200, uri: '480p/playlist.m3u8' }
        ]
      },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/videos/v_8921a/manifest" -H "Accept: application/json"`,
      jsSnippet: `const response = await fetch('https://api.zenith.dev/api/v1/videos/v_8921a/manifest');
const manifest = await response.json();`,
      reactQuerySnippet: `import { useQuery } from '@tanstack/react-query';

export function useVideoManifest(videoId) {
  return useQuery({
    queryKey: ['video-manifest', videoId],
    queryFn: () => fetch(\`https://api.zenith.dev/api/v1/videos/\${videoId}/manifest\`).then(r => r.json())
  });
}`,
      pythonSnippet: `import requests

res = requests.get("https://api.zenith.dev/api/v1/videos/v_8921a/manifest")
print(res.json())`
    },
    {
      id: 'ep-vid-subscribe',
      method: 'POST',
      path: '/api/v1/channels/{id}/subscribe',
      tag: 'COMMUNITY & INTERACTIONS',
      summary: 'Subscribe or unsubscribe to a creator channel',
      authType: 'Bearer JWT',
      requestHeaders: {
        'Authorization': 'Bearer zenith_jwt_token_sample',
        'Content-Type': 'application/json'
      },
      queryParams: [],
      sampleRequestBody: {
        notifications_enabled: true
      },
      sampleResponseStatus: 200,
      sampleResponseBody: {
        status: 'success',
        action: 'SUBSCRIBED',
        channel_id: 'c_creator_88',
        subscribers_count: 142589,
        timestamp: '2026-10-24T12:00:00.000Z'
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/channels/c_creator_88/subscribe" -H "Authorization: Bearer YOUR_TOKEN"`,
      jsSnippet: `const res = await fetch('https://api.zenith.dev/api/v1/channels/c_creator_88/subscribe', { method: 'POST' });`,
      reactQuerySnippet: `export const useSubscribe = () => useMutation({ mutationFn: (id) => axios.post(\`/channels/\${id}/subscribe\`) });`,
      pythonSnippet: `res = requests.post("https://api.zenith.dev/api/v1/channels/c_creator_88/subscribe")`
    },
    {
      id: 'ep-vid-comments',
      method: 'POST',
      path: '/api/v1/videos/{id}/comments',
      tag: 'COMMUNITY & INTERACTIONS',
      summary: 'Publish a timestamped comment on a video',
      authType: 'Bearer JWT',
      requestHeaders: {
        'Authorization': 'Bearer zenith_jwt_token_sample',
        'Content-Type': 'application/json'
      },
      queryParams: [],
      sampleRequestBody: {
        comment_text: 'Incredible sound engineering on this mix!',
        timestamp_sec: 142
      },
      sampleResponseStatus: 201,
      sampleResponseBody: {
        status: 'created',
        comment_id: 'cmt_9912',
        user_name: 'Dheeraj Kaushik',
        comment_text: 'Incredible sound engineering on this mix!',
        created_at: '2026-10-24T12:00:00.000Z'
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/videos/v_8921a/comments" -d '{"comment_text": "Great video!"}'`,
      jsSnippet: `const res = await fetch('https://api.zenith.dev/api/v1/videos/v_8921a/comments', { method: 'POST', body: JSON.stringify({ comment_text: 'Great video!' }) });`,
      reactQuerySnippet: `export const useAddComment = () => useMutation({ mutationFn: (c) => axios.post('/comments', c) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/videos/v_8921a/comments", json={"comment_text": "Great!"})`
    },
    {
      id: 'ep-vid-history',
      method: 'PUT',
      path: '/api/v1/history/watch',
      tag: 'VIDEO MANAGEMENT & PLAYBACK',
      summary: 'Sync resume position and playback progress',
      authType: 'Bearer JWT',
      requestHeaders: {
        'Authorization': 'Bearer zenith_jwt_token_sample',
        'Content-Type': 'application/json'
      },
      queryParams: [],
      sampleRequestBody: {
        video_id: 'v_8921a',
        position_seconds: 485,
        completed: false
      },
      sampleResponseStatus: 200,
      sampleResponseBody: {
        status: 'synced',
        saved_position_sec: 485,
        updated_at: '2026-10-24T12:00:00.000Z'
      },
      curlExample: `curl -X PUT "https://api.zenith.dev/api/v1/history/watch" -d '{"video_id": "v_8921a", "position_seconds": 485}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/history/watch', { method: 'PUT', body: JSON.stringify({ position_seconds: 485 }) });`,
      reactQuerySnippet: `export const useSyncWatchHistory = () => useMutation({ mutationFn: (h) => axios.put('/history/watch', h) });`,
      pythonSnippet: `requests.put("https://api.zenith.dev/api/v1/history/watch", json={"position_seconds": 485})`
    },
    {
      id: 'ep-vid-live-stream',
      method: 'POST',
      path: '/api/v1/streams/live/start',
      tag: 'LIVE BROADCAST & WEBRTC',
      summary: 'Initialize low-latency RTMP/WebRTC broadcast session',
      authType: 'Bearer JWT',
      requestHeaders: {
        'Authorization': 'Bearer zenith_jwt_token_sample',
        'Content-Type': 'application/json'
      },
      queryParams: [],
      sampleRequestBody: {
        stream_title: 'Weekend Gaming Championship Live',
        enable_chat: true,
        record_vod: true
      },
      sampleResponseStatus: 201,
      sampleResponseBody: {
        status: 'broadcasting',
        stream_id: 'strm_9924a',
        rtmp_ingest_url: 'rtmp://live.zenith.dev/app/stream_key_secret_xyz',
        playback_hls: 'https://cdn.zenith.dev/live/strm_9924a/index.m3u8',
        webrtc_ws: 'wss://webrtc.zenith.dev/room/strm_9924a'
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/streams/live/start" -d '{"stream_title": "Live Championship"}'`,
      jsSnippet: `const res = await fetch('https://api.zenith.dev/api/v1/streams/live/start', { method: 'POST', body: JSON.stringify({ stream_title: 'Live' }) });`,
      reactQuerySnippet: `export const useStartLiveStream = () => useMutation({ mutationFn: (s) => axios.post('/streams/live/start', s) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/streams/live/start", json={"stream_title": "Live"})`
    }
  ]
};

// 2. E-COMMERCE & RETAIL
export const ECOMMERCE_APIS: DomainApiCatalog = {
  domainKey: 'ecommerce',
  domainTitle: 'Multi-Vendor E-Commerce Platform',
  baseUrl: 'https://api.zenith.dev',
  endpoints: [
    {
      id: 'ep-ecom-search',
      method: 'GET',
      path: '/api/v1/products/search',
      tag: 'CATALOG & DISCOVERY',
      summary: 'Search catalog with faceted category filters',
      authType: 'None',
      requestHeaders: { 'Accept': 'application/json' },
      queryParams: [
        { name: 'q', type: 'string', required: true, description: 'Search keywords' },
        { name: 'category', type: 'string', required: false, description: 'Filter category' }
      ],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: {
        total: 124,
        products: [
          { id: 'prod_101', title: 'Noise-Cancelling Wireless Headphones', price: 199.99, in_stock: true }
        ]
      },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/products/search?q=headphones"`,
      jsSnippet: `const res = await fetch('https://api.zenith.dev/api/v1/products/search?q=headphones');`,
      reactQuerySnippet: `export const useSearchProducts = (q) => useQuery({ queryKey: ['products', q], queryFn: () => axios.get(\`/products/search?q=\${q}\`) });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/products/search", params={"q": "headphones"})`
    },
    {
      id: 'ep-ecom-cart',
      method: 'POST',
      path: '/api/v1/cart/items',
      tag: 'CART & CHECKOUT',
      summary: 'Add item to user distributed cart session',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer zenith_token', 'Content-Type': 'application/json' },
      queryParams: [],
      sampleRequestBody: {
        product_id: 'prod_101',
        quantity: 2
      },
      sampleResponseStatus: 200,
      sampleResponseBody: {
        cart_id: 'cart_8829',
        items_count: 2,
        subtotal: 399.98
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/cart/items" -d '{"product_id": "prod_101", "quantity": 2}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/cart/items', { method: 'POST', body: JSON.stringify({ product_id: 'prod_101', quantity: 2 }) });`,
      reactQuerySnippet: `export const useAddToCart = () => useMutation({ mutationFn: (i) => axios.post('/cart/items', i) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/cart/items", json={"product_id": "prod_101", "quantity": 2})`
    },
    {
      id: 'ep-ecom-checkout',
      method: 'POST',
      path: '/api/v1/orders/checkout',
      tag: 'CART & CHECKOUT',
      summary: 'Create pending order and reserve inventory',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer zenith_token', 'Content-Type': 'application/json' },
      queryParams: [],
      sampleRequestBody: {
        cart_id: 'cart_8829',
        shipping_address: '100 Market St, San Francisco, CA'
      },
      sampleResponseStatus: 201,
      sampleResponseBody: {
        order_id: 'ord_7719a',
        order_status: 'PENDING_PAYMENT',
        total_amount: 399.98
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/orders/checkout" -d '{"cart_id": "cart_8829"}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/orders/checkout', { method: 'POST', body: JSON.stringify({ cart_id: 'cart_8829' }) });`,
      reactQuerySnippet: `export const useCheckout = () => useMutation({ mutationFn: (d) => axios.post('/orders/checkout', d) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/orders/checkout", json={"cart_id": "cart_8829"})`
    },
    {
      id: 'ep-ecom-payment',
      method: 'POST',
      path: '/api/v1/payments/intent',
      tag: 'PAYMENTS & SETTLEMENT',
      summary: 'Generate Stripe PaymentIntent with idempotency token',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer zenith_token', 'Content-Type': 'application/json', 'Idempotency-Key': 'key_991' },
      queryParams: [],
      sampleRequestBody: {
        order_id: 'ord_7719a',
        payment_method: 'card'
      },
      sampleResponseStatus: 200,
      sampleResponseBody: {
        client_secret: 'pi_3MtwBwLkdCwWatSf0p9p2Xhu_secret_yr3',
        status: 'requires_payment_method',
        amount: 39998
      },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/payments/intent" -d '{"order_id": "ord_7719a"}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/payments/intent', { method: 'POST', body: JSON.stringify({ order_id: 'ord_7719a' }) });`,
      reactQuerySnippet: `export const usePaymentIntent = () => useMutation({ mutationFn: (p) => axios.post('/payments/intent', p) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/payments/intent", json={"order_id": "ord_7719a"})`
    },
    {
      id: 'ep-ecom-inventory',
      method: 'GET',
      path: '/api/v1/vendors/{id}/inventory',
      tag: 'VENDOR SERVICES',
      summary: 'Check merchant stock replenishment levels',
      authType: 'API Key',
      requestHeaders: { 'X-API-KEY': 'vendor_key_992' },
      queryParams: [],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: {
        vendor_id: 'vnd_01',
        total_skus: 45,
        low_stock_alerts: 2
      },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/vendors/vnd_01/inventory" -H "X-API-KEY: KEY"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/vendors/vnd_01/inventory');`,
      reactQuerySnippet: `export const useVendorInventory = (id) => useQuery({ queryKey: ['inventory', id], queryFn: () => axios.get(\`/vendors/\${id}/inventory\`) });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/vendors/vnd_01/inventory")`
    },
    {
      id: 'ep-ecom-profile',
      method: 'GET',
      path: '/api/v1/users/profile',
      tag: 'USER ACCOUNT',
      summary: 'Get customer order history and saved cards',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer zenith_token' },
      queryParams: [],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: {
        user_id: 'usr_881',
        email: 'alex@example.com',
        lifetime_orders: 14
      },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/users/profile" -H "Authorization: Bearer YOUR_TOKEN"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/users/profile');`,
      reactQuerySnippet: `export const useUserProfile = () => useQuery({ queryKey: ['profile'], queryFn: () => axios.get('/users/profile') });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/users/profile")`
    }
  ]
};

// 3. FINTECH & CORE BANKING
export const FINTECH_APIS: DomainApiCatalog = {
  domainKey: 'fintech',
  domainTitle: 'Core Banking & Ledger Architecture',
  baseUrl: 'https://api.zenith.dev',
  endpoints: [
    {
      id: 'ep-fin-balance',
      method: 'GET',
      path: '/api/v1/accounts/balance',
      tag: 'ACCOUNTS & LEDGER',
      summary: 'Fetch real-time settled ledger balance',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer bank_token' },
      queryParams: [{ name: 'account_id', type: 'UUID', required: true, description: 'Bank account number' }],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: { account_number: 'US8921882', settled_balance: 148520.45, currency: 'USD' },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/accounts/balance?account_id=acc_01"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/accounts/balance?account_id=acc_01');`,
      reactQuerySnippet: `export const useBalance = (id) => useQuery({ queryKey: ['balance', id], queryFn: () => axios.get(\`/accounts/balance?account_id=\${id}\`) });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/accounts/balance")`
    },
    {
      id: 'ep-fin-transfer',
      method: 'POST',
      path: '/api/v1/transactions/transfer',
      tag: 'PAYMENTS & WIRES',
      summary: 'Execute atomic double-entry ledger wire transfer',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer bank_token', 'Content-Type': 'application/json' },
      queryParams: [],
      sampleRequestBody: { source_account: 'acc_01', destination_account: 'acc_02', amount: 5000.00, memo: 'Invoice #889' },
      sampleResponseStatus: 200,
      sampleResponseBody: { transaction_id: 'txn_99182', status: 'SETTLED', debit_entry: 'dr_11', credit_entry: 'cr_22' },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/transactions/transfer" -d '{"amount": 5000}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/transactions/transfer', { method: 'POST', body: JSON.stringify({ amount: 5000 }) });`,
      reactQuerySnippet: `export const useTransfer = () => useMutation({ mutationFn: (t) => axios.post('/transactions/transfer', t) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/transactions/transfer", json={"amount": 5000})`
    },
    {
      id: 'ep-fin-fraud',
      method: 'POST',
      path: '/api/v1/aml/fraud-score',
      tag: 'AML & COMPLIANCE',
      summary: 'Run real-time ML fraud rule evaluation',
      authType: 'API Key',
      requestHeaders: { 'X-API-KEY': 'risk_engine_key' },
      queryParams: [],
      sampleRequestBody: { transaction_id: 'txn_99182', ip: '198.51.100.4', velocity_count: 1 },
      sampleResponseStatus: 200,
      sampleResponseBody: { risk_score: 12, decision: 'APPROVE', rules_triggered: [] },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/aml/fraud-score" -d '{"transaction_id": "txn_99182"}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/aml/fraud-score', { method: 'POST' });`,
      reactQuerySnippet: `export const useFraudScore = () => useMutation({ mutationFn: (f) => axios.post('/aml/fraud-score', f) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/aml/fraud-score", json={})`
    },
    {
      id: 'ep-fin-tokenize',
      method: 'POST',
      path: '/api/v1/cards/tokenize',
      tag: 'CARD ISSUANCE',
      summary: 'Tokenize virtual credit card with PCI vault',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer bank_token' },
      queryParams: [],
      sampleRequestBody: { pan_encrypted: 'cipher_blob_991', expiry: '12/28' },
      sampleResponseStatus: 201,
      sampleResponseBody: { card_token: 'tok_visa_4242', brand: 'VISA', status: 'ACTIVE' },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/cards/tokenize"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/cards/tokenize', { method: 'POST' });`,
      reactQuerySnippet: `export const useTokenizeCard = () => useMutation({ mutationFn: (c) => axios.post('/cards/tokenize', c) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/cards/tokenize")`
    },
    {
      id: 'ep-fin-kyc',
      method: 'POST',
      path: '/api/v1/kyc/verify',
      tag: 'AML & COMPLIANCE',
      summary: 'Submit identity papers for KYC tier 1 approval',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer bank_token' },
      queryParams: [],
      sampleRequestBody: { legal_name: 'Jane Doe', tax_id: 'XXX-XX-1234' },
      sampleResponseStatus: 200,
      sampleResponseBody: { kyc_status: 'VERIFIED', risk_tier: 'LOW' },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/kyc/verify"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/kyc/verify', { method: 'POST' });`,
      reactQuerySnippet: `export const useKycVerify = () => useMutation({ mutationFn: (k) => axios.post('/kyc/verify', k) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/kyc/verify")`
    },
    {
      id: 'ep-fin-reconciliation',
      method: 'GET',
      path: '/api/v1/ledger/reconciliation',
      tag: 'ACCOUNTS & LEDGER',
      summary: 'Verify double-entry mathematical balance parity',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer bank_token' },
      queryParams: [],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: { parity_check: 'BALANCED', total_debits: 15420000.00, total_credits: 15420000.00 },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/ledger/reconciliation"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/ledger/reconciliation');`,
      reactQuerySnippet: `export const useReconcile = () => useQuery({ queryKey: ['reconcile'], queryFn: () => axios.get('/ledger/reconciliation') });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/ledger/reconciliation")`
    }
  ]
};

// 4. HEALTHCARE & HIPAA
export const HEALTHCARE_APIS: DomainApiCatalog = {
  domainKey: 'healthcare',
  domainTitle: 'HIPAA-Compliant Telehealth Platform',
  baseUrl: 'https://api.zenith.dev',
  endpoints: [
    {
      id: 'ep-hc-ehr',
      method: 'GET',
      path: '/api/v1/patients/{id}/ehr',
      tag: 'CLINICAL ENCOUNTERS',
      summary: 'Decrypt patient clinical SOAP notes with envelope key',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer clinician_token', 'X-Audit-Reason': 'ENCOUNTER_REVIEW' },
      queryParams: [],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: { patient_id: 'p_8819', diagnosis_code: 'ICD10-I10', clinical_notes: 'Encrypted chart read cleanly' },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/patients/p_8819/ehr"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/patients/p_8819/ehr');`,
      reactQuerySnippet: `export const usePatientEHR = (id) => useQuery({ queryKey: ['ehr', id], queryFn: () => axios.get(\`/patients/\${id}/ehr\`) });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/patients/p_8819/ehr")`
    },
    {
      id: 'ep-hc-schedule',
      method: 'POST',
      path: '/api/v1/appointments/schedule',
      tag: 'TELEHEALTH & VISITS',
      summary: 'Schedule encrypted telehealth video consult',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer patient_token' },
      queryParams: [],
      sampleRequestBody: { doctor_id: 'doc_11', slot_time: '2026-10-25T14:00:00Z' },
      sampleResponseStatus: 201,
      sampleResponseBody: { appointment_id: 'apt_992', status: 'CONFIRMED', webrtc_room: 'https://telehealth.zenith.dev/room/apt_992' },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/appointments/schedule" -d '{"doctor_id": "doc_11"}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/appointments/schedule', { method: 'POST' });`,
      reactQuerySnippet: `export const useScheduleApt = () => useMutation({ mutationFn: (a) => axios.post('/appointments/schedule', a) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/appointments/schedule")`
    },
    {
      id: 'ep-hc-webrtc-token',
      method: 'POST',
      path: '/api/v1/telehealth/session/join',
      tag: 'TELEHEALTH & VISITS',
      summary: 'Generate end-to-end encrypted video consult token',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer patient_token' },
      queryParams: [],
      sampleRequestBody: { appointment_id: 'apt_992' },
      sampleResponseStatus: 200,
      sampleResponseBody: { token: 'jwt_webrtc_livekit_token_xyz', expires_in: 3600 },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/telehealth/session/join"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/telehealth/session/join', { method: 'POST' });`,
      reactQuerySnippet: `export const useJoinVideoSession = () => useMutation({ mutationFn: (s) => axios.post('/telehealth/session/join', s) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/telehealth/session/join")`
    },
    {
      id: 'ep-hc-prescription',
      method: 'POST',
      path: '/api/v1/prescriptions/issue',
      tag: 'PHARMACY & ORDERS',
      summary: 'Issue digitally signed e-prescription',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer doctor_token' },
      queryParams: [],
      sampleRequestBody: { patient_id: 'p_8819', medication: 'Amoxicillin 500mg', refills: 1 },
      sampleResponseStatus: 201,
      sampleResponseBody: { rx_id: 'rx_9918', dea_signature: 'VALID_ECDSA', pharmacy_routed: true },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/prescriptions/issue"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/prescriptions/issue', { method: 'POST' });`,
      reactQuerySnippet: `export const useIssueRx = () => useMutation({ mutationFn: (r) => axios.post('/prescriptions/issue', r) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/prescriptions/issue")`
    },
    {
      id: 'ep-hc-audit',
      method: 'POST',
      path: '/api/v1/audit/phi-access',
      tag: 'HIPAA COMPLIANCE',
      summary: 'Append immutable access record to audit ledger',
      authType: 'API Key',
      requestHeaders: { 'X-API-KEY': 'audit_service_key' },
      queryParams: [],
      sampleRequestBody: { actor_id: 'doc_11', action: 'PHI_READ', resource: 'patient_p_8819' },
      sampleResponseStatus: 200,
      sampleResponseBody: { audit_id: 'aud_881', s3_object_lock: 'ENABLED' },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/audit/phi-access"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/audit/phi-access', { method: 'POST' });`,
      reactQuerySnippet: `export const useLogAudit = () => useMutation({ mutationFn: (a) => axios.post('/audit/phi-access', a) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/audit/phi-access")`
    },
    {
      id: 'ep-hc-doctors',
      method: 'GET',
      path: '/api/v1/doctors/roster',
      tag: 'CLINICAL ENCOUNTERS',
      summary: 'List available licensed physicians by specialty',
      authType: 'None',
      requestHeaders: {},
      queryParams: [{ name: 'specialty', type: 'string', required: false, description: 'Cardiology, etc.' }],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: { specialists: [{ id: 'doc_11', name: 'Dr. Sarah Connor', specialty: 'Cardiology' }] },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/doctors/roster"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/doctors/roster');`,
      reactQuerySnippet: `export const useDoctorRoster = () => useQuery({ queryKey: ['doctors'], queryFn: () => axios.get('/doctors/roster') });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/doctors/roster")`
    }
  ]
};

// 5. AI SAAS & VECTOR DB
export const AISAAS_APIS: DomainApiCatalog = {
  domainKey: 'ai-saas',
  domainTitle: 'AI Agent & Vector Search Architecture',
  baseUrl: 'https://api.zenith.dev',
  endpoints: [
    {
      id: 'ep-ai-chat',
      method: 'POST',
      path: '/api/v1/chat/completions',
      tag: 'INFERENCE & AGENTS',
      summary: 'Stream generative LLM response with tool execution',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer ai_key', 'Content-Type': 'application/json' },
      queryParams: [],
      sampleRequestBody: { model: 'gpt-4o', messages: [{ role: 'user', content: 'Explain vector indexing' }], stream: true },
      sampleResponseStatus: 200,
      sampleResponseBody: { id: 'chatcmpl_99', choices: [{ message: { role: 'assistant', content: 'Vector indexing organizes embeddings...' } }] },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/chat/completions" -d '{"model": "gpt-4o"}'`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/chat/completions', { method: 'POST' });`,
      reactQuerySnippet: `export const useChatCompletion = () => useMutation({ mutationFn: (c) => axios.post('/chat/completions', c) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/chat/completions")`
    },
    {
      id: 'ep-ai-embeddings',
      method: 'POST',
      path: '/api/v1/embeddings/create',
      tag: 'VECTOR SEARCH & RAG',
      summary: 'Generate 1536-dimensional cosine embeddings',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer ai_key' },
      queryParams: [],
      sampleRequestBody: { input: 'Enterprise document clause', model: 'text-embedding-3-small' },
      sampleResponseStatus: 200,
      sampleResponseBody: { data: [{ embedding: [0.012, -0.045, 0.089], index: 0 }], usage: { prompt_tokens: 8 } },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/embeddings/create"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/embeddings/create', { method: 'POST' });`,
      reactQuerySnippet: `export const useCreateEmbeddings = () => useMutation({ mutationFn: (e) => axios.post('/embeddings/create', e) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/embeddings/create")`
    },
    {
      id: 'ep-ai-vectorize',
      method: 'POST',
      path: '/api/v1/documents/vectorize',
      tag: 'VECTOR SEARCH & RAG',
      summary: 'Chunk PDF document and upsert to Pinecone/Milvus index',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer ai_key' },
      queryParams: [],
      sampleRequestBody: { doc_id: 'doc_101', chunk_size: 512, overlap: 64 },
      sampleResponseStatus: 201,
      sampleResponseBody: { status: 'indexed', chunks_created: 48, vector_index: 'pinecone-prod' },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/documents/vectorize"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/documents/vectorize', { method: 'POST' });`,
      reactQuerySnippet: `export const useVectorizeDoc = () => useMutation({ mutationFn: (v) => axios.post('/documents/vectorize', v) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/documents/vectorize")`
    },
    {
      id: 'ep-ai-quota',
      method: 'GET',
      path: '/api/v1/workspaces/{id}/quota',
      tag: 'TENANCY & BILLING',
      summary: 'Check monthly token consumption against tier quota',
      authType: 'Bearer JWT',
      requestHeaders: { 'Authorization': 'Bearer ai_key' },
      queryParams: [],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: { tier: 'ENTERPRISE', tokens_used: 4200000, limit: 10000000, cost_usd: 126.00 },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/workspaces/ws_01/quota"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/workspaces/ws_01/quota');`,
      reactQuerySnippet: `export const useWorkspaceQuota = (id) => useQuery({ queryKey: ['quota', id], queryFn: () => axios.get(\`/workspaces/\${id}/quota\`) });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/workspaces/ws_01/quota")`
    },
    {
      id: 'ep-ai-models',
      method: 'GET',
      path: '/api/v1/models/list',
      tag: 'INFERENCE & AGENTS',
      summary: 'List available models and live latency benchmarks',
      authType: 'None',
      requestHeaders: {},
      queryParams: [],
      sampleRequestBody: {},
      sampleResponseStatus: 200,
      sampleResponseBody: { models: ['gpt-4o', 'claude-3-5-sonnet', 'gemini-1-5-pro', 'llama-3-70b'] },
      curlExample: `curl -X GET "https://api.zenith.dev/api/v1/models/list"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/models/list');`,
      reactQuerySnippet: `export const useModelList = () => useQuery({ queryKey: ['models'], queryFn: () => axios.get('/models/list') });`,
      pythonSnippet: `requests.get("https://api.zenith.dev/api/v1/models/list")`
    },
    {
      id: 'ep-ai-semantic-cache',
      method: 'POST',
      path: '/api/v1/semantic-cache/query',
      tag: 'VECTOR SEARCH & RAG',
      summary: 'Probe Redis semantic cache for similarity hit',
      authType: 'API Key',
      requestHeaders: { 'X-API-KEY': 'cache_key' },
      queryParams: [],
      sampleRequestBody: { prompt_hash: 'h_8892', threshold: 0.95 },
      sampleResponseStatus: 200,
      sampleResponseBody: { cache_hit: true, cached_response: 'Vector indexing organizes...', saved_latency_ms: 1200 },
      curlExample: `curl -X POST "https://api.zenith.dev/api/v1/semantic-cache/query"`,
      jsSnippet: `await fetch('https://api.zenith.dev/api/v1/semantic-cache/query', { method: 'POST' });`,
      reactQuerySnippet: `export const useSemanticCache = () => useMutation({ mutationFn: (q) => axios.post('/semantic-cache/query', q) });`,
      pythonSnippet: `requests.post("https://api.zenith.dev/api/v1/semantic-cache/query")`
    }
  ]
};

// RESOLVER: Return 6 unique endpoints matching the prompt / project title
export function resolveDomainApiCatalog(prompt: string = '', projectName: string = ''): DomainApiCatalog {
  const combined = `${prompt} ${projectName}`.toLowerCase();

  if (/video|stream|streaming|youtube|twitch|channel|hls|media|broadcast|rendition/i.test(combined)) {
    return VIDEO_STREAMING_APIS;
  }
  if (/health|hipaa|patient|doctor|telehealth|telemedicine|medical|clinic|ehr/i.test(combined)) {
    return HEALTHCARE_APIS;
  }
  if (/fintech|bank|crypto|ledger|wallet|wire|aml|fraud|trading|card/i.test(combined)) {
    return FINTECH_APIS;
  }
  if (/ai|llm|rag|vector|embedding|pinecone|openai|agent|model/i.test(combined)) {
    return AISAAS_APIS;
  }

  // Default to E-Commerce
  return ECOMMERCE_APIS;
}
