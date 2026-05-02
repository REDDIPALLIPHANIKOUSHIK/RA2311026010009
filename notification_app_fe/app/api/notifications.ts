import axios from 'axios';

const API_URL = 'http://20.207.122.201/evaluation-service/notifications';
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwcjQ4NDhAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwMzE2NCwiaWF0IjoxNzc3NzAyMjY0LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiYmNkMzZhMGEtY2Y2ZC00NDMxLWJmNDEtOGE2OGU2MmQ3ZjJjIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoicmVkZGlwYWxsaSBwaGFuaSBrb3VzaGlrIiwic3ViIjoiMTA0ZmUxYjMtOTI1NS00MzNhLTkzMTAtMmNjMDhjOTdkYjA3In0sImVtYWlsIjoicHI0ODQ4QHNybWlzdC5lZHUuaW4iLCJuYW1lIjoicmVkZGlwYWxsaSBwaGFuaSBrb3VzaGlrIiwicm9sbE5vIjoicmEyMzExMDI2MDEwMDA5IiwiYWNjZXNzQ29kZSI6IlFrYnB4SCIsImNsaWVudElEIjoiMTA0ZmUxYjMtOTI1NS00MzNhLTkzMTAtMmNjMDhjOTdkYjA3IiwiY2xpZW50U2VjcmV0IjoiZnVIQ3ptWU5TbnhtUGFFWiJ9.cCLNlZm3D92e2imFvewcCvpvmXRJtGERWu9GVcAjrfs';

export interface Notification {
  ID: string;
  Type: 'Placement' | 'Result' | 'Event';
  Message: string;
  Timestamp: string;
}

export async function fetchNotifications(params?: {
  limit?: number;
  page?: number;
  notification_type?: string;
}): Promise<Notification[]> {
  const res = await axios.get(API_URL, {
    headers: { Authorization: 'Bearer ' + TOKEN },
    params,
  });
  return res.data.notifications || [];
}

export function getWeight(type: string): number {
  if (type === 'Placement') return 3;
  if (type === 'Result') return 2;
  return 1;
}

export function getScore(n: Notification): number {
  return getWeight(n.Type) * 1e12 + new Date(n.Timestamp).getTime();
}