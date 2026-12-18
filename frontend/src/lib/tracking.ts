"use client";

import { apiFetch, getSessionId } from './api';
import type { TrackedEventName } from './types';

export async function trackEvent(
  name: TrackedEventName,
  metadata: Record<string, unknown> = {},
) {
  try {
    await apiFetch<{ accepted: boolean }>('/events', {
      method: 'POST',
      headers: { 'x-session-id': getSessionId() },
      body: JSON.stringify({
        name,
        sessionId: getSessionId(),
        route: window.location.pathname,
        metadata: { ...metadata, source: 'frontend' },
      }),
    });
  } catch {
    // Event tracking is best effort and must not break the user action.
  }
}
