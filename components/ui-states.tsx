"use client";

import { AlertTriangle, Inbox, LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading workspace…" }: { label?: string }) {
  return <div className="state-card" role="status"><LoaderCircle className="spin" size={20}/><span>{label}</span></div>;
}

export function EmptyState({ title = "Nothing to show yet", message = "When records are available, they will appear here." }: { title?: string; message?: string }) {
  return <div className="state-card"><Inbox size={21}/><div><b>{title}</b><p>{message}</p></div></div>;
}

export function ErrorState({ title = "Something went wrong", message = "Please try again. If the issue continues, contact your administrator." }: { title?: string; message?: string }) {
  return <div className="state-card state-error" role="alert"><AlertTriangle size={21}/><div><b>{title}</b><p>{message}</p></div></div>;
}
