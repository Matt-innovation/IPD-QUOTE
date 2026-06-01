const API_KEY = 'smk-c36d33-d26ac790f56a8a83-561accb37786cecc';
const BASE = 'https://api.servicem8.com/api_1.0';
const AUTH = 'Basic ' + Buffer.from(API_KEY + ':').toString('base64');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const { action, jobNumber, jobUuid, items } = JSON.parse(event.body || '{}');

  try {
    if (action === 'getJob') {
      const res = await fetch(`${BASE}/job.json?%24filter=generated_job_id%20eq%20'${jobNumber}'`, {
        headers: { 'Authorization': AUTH }
      });
      const data = await res.json();
      return { statusCode: 200, headers, body: JSON.stringify(data) };
    }

    if (action === 'getBundles') {
      const res = await fetch(`${BASE}/materialbundle.json`, {
        headers: { 'Authorization': AUTH }
      });
      const data = await res.json();
      return { statusCode: 200, headers, body: JSON.stringify(data) };
    }

    if (action === 'pushQuote') {
      const results = [];
      for (const item of items) {
        const payload = {
          job_uuid: jobUuid,
          material_uuid: item.uuid,
          name: item.name,
          description: item.description || '',
          qty: item.qty,
          unit_cost: parseFloat(item.unit_cost || 0),
          active: 'Y'
        };
        const res = await fetch(`${BASE}/jobmaterial.json`, {
          method: 'POST',
          headers: { 'Authorization': AUTH, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        results.push({ status: res.status, name: item.name });
      }
      return { statusCode: 200, headers, body: JSON.stringify({ success: true, results }) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Unknown action' }) };

  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
