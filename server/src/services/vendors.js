import 'dotenv/config';

// Tiny HTTP clients for the sandbox vendors. Our features call THESE, over HTTP,
// exactly like you'd call a real company's API. (FOH-16 uses dashsim, BOH-14/15 use freshco.)
const base = () => process.env.SERVER_URL || 'http://localhost:4000';

async function call(url, { method = 'GET', body, headers }) {
  const res = await fetch(url, { method, headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Vendor answered ${res.status}`);
    err.status = 502; // the vendor failed, not the diner
    throw err;
  }
  return data;
}

export const dashsim = {
  quote: (pickup, dropoff) => call(`${base()}/sandbox/dashsim/v1/quotes`, { method: 'POST', body: { pickup, dropoff }, headers: { 'x-dashsim-key': process.env.DASHSIM_API_KEY } }),
  createDelivery: (body) => call(`${base()}/sandbox/dashsim/v1/deliveries`, { method: 'POST', body, headers: { 'x-dashsim-key': process.env.DASHSIM_API_KEY } }),
  getDelivery: (id) => call(`${base()}/sandbox/dashsim/v1/deliveries/${id}`, { headers: { 'x-dashsim-key': process.env.DASHSIM_API_KEY } }),
};

export const freshco = {
  catalog: () => call(`${base()}/sandbox/freshco/v1/catalog`, { headers: { 'x-freshco-key': process.env.FRESHCO_API_KEY } }),
  createOrder: (body) => call(`${base()}/sandbox/freshco/v1/orders`, { method: 'POST', body, headers: { 'x-freshco-key': process.env.FRESHCO_API_KEY } }),
  payOrder: (id, paymentReference) => call(`${base()}/sandbox/freshco/v1/orders/${id}/pay`, { method: 'POST', body: { paymentReference }, headers: { 'x-freshco-key': process.env.FRESHCO_API_KEY } }),
};

/** Where vendors should send webhooks */
export const webhookUrl = (path) => `${base()}/api/webhooks/${path}`;
