const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export async function generateQuiz(payload, signal) {
  const response = await fetch(`${API_BASE_URL}/api/generate-quiz`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new Error('Received an invalid response from the quiz server.');
  }

  if (!response.ok) {
    const message =
      data?.error?.message ||
      `Quiz generation failed with status ${response.status}.`;
    const err = new Error(message);
    err.code = data?.error?.code;
    err.details = data?.error?.details;
    throw err;
  }

  return data;
}
