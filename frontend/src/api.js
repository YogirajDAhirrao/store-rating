const API = 'http://localhost:3000/api';

function token() {
  return localStorage.getItem('token');
}

export async function get(path) {
  const res = await fetch(API + path, {
    headers: token() ? { Authorization: `Bearer ${token()}` } : {},
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.error || data?.errors?.join(', ') || 'Something went wrong';
    throw new Error(msg);
  }
  return data;
}

export async function post(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.error || data?.errors?.join(', ') || 'Something went wrong';
    throw new Error(msg);
  }
  return data;
}

export async function put(path, body) {
  const res = await fetch(API + path, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.error || data?.errors?.join(', ') || 'Something went wrong';
    throw new Error(msg);
  }
  return data;
}
