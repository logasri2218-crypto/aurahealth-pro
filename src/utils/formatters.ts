import type { UrgencyLevel, RequestStatus, OrganQueueStatus } from '../types';

export function formatRelativeTime(dateString?: string): string {
  if (!dateString) return 'Recently';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Recently';
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDate(dateString?: string): string {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function getUrgencyBadgeColor(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 'critical':
      return 'bg-red-100 text-red-700 border-red-200 pulse-urgent';
    case 'urgent':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'routine':
    default:
      return 'bg-blue-100 text-blue-700 border-blue-200';
  }
}

export function getStatusBadgeColor(status: RequestStatus | OrganQueueStatus): string {
  switch (status) {
    case 'completed':
    case 'transplanted':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'accepted':
    case 'matched':
      return 'bg-purple-100 text-purple-700 border-purple-200';
    case 'pending':
    case 'waiting':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'cancelled':
    case 'deceased':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
