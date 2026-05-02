"use client";
import { useEffect, useState } from "react";
import { Container, Typography, Chip, Card, CardContent, CircularProgress, Alert, Select, MenuItem, FormControl, InputLabel, Pagination } from "@mui/material";
import Link from "next/link";

interface Notif { ID: string; Type: string; Message: string; Timestamp: string; }

export default function Home() {
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const stored = localStorage.getItem("viewedIds");
    if (stored) setViewedIds(new Set(JSON.parse(stored)));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ limit: "10", page: String(page) });
    if (filter) params.append("notification_type", filter);
    fetch("/notifications?" + params.toString())
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(d => setNotifications(d.notifications || []))
      .catch(e => setError("Error: " + e.message))
      .finally(() => setLoading(false));
  }, [page, filter]);

  const markViewed = (id: string) => {
    const updated = new Set(viewedIds).add(id);
    setViewedIds(updated);
    localStorage.setItem("viewedIds", JSON.stringify([...updated]));
  };

  const color = (t: string) => t === "Placement" ? "#d32f2f" : t === "Result" ? "#ed6c02" : "#0288d1";

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24, flexWrap:"wrap", gap:16 }}>
        <Typography variant="h5" fontWeight="bold">📢 All Notifications</Typography>
        <Link href="/priority" style={{ textDecoration:"none" }}>
          <Chip label="⭐ Priority Inbox" color="primary" clickable />
        </Link>
      </div>

      <FormControl sx={{ mb:3, minWidth:200 }} size="small">
        <InputLabel>Filter by Type</InputLabel>
        <Select value={filter} label="Filter by Type" onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          <MenuItem value="">All Types</MenuItem>
          <MenuItem value="Event">Event</MenuItem>
          <MenuItem value="Result">Result</MenuItem>
          <MenuItem value="Placement">Placement</MenuItem>
        </Select>
      </FormControl>

      {loading && <div style={{ display:"flex", justifyContent:"center", padding:32 }}><CircularProgress /></div>}
      {error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}

      {!loading && notifications.map((n) => (
        <Card key={n.ID} onClick={() => markViewed(n.ID)} sx={{ mb:2, cursor:"pointer", borderLeft:"4px solid "+(viewedIds.has(n.ID)?"#ccc":color(n.Type)), opacity:viewedIds.has(n.ID)?0.65:1, "&:hover":{ boxShadow:3 } }}>
          <CardContent>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                <Typography variant="body1" fontWeight={viewedIds.has(n.ID)?"normal":"bold"}>{n.Message}</Typography>
                {!viewedIds.has(n.ID) && <Chip label="NEW" color="success" size="small" />}
              </div>
              <Chip label={n.Type} size="small" sx={{ bgcolor:color(n.Type), color:"white", flexShrink:0 }} />
            </div>
            <Typography variant="caption" color="text.secondary">{new Date(n.Timestamp).toLocaleString()}</Typography>
          </CardContent>
        </Card>
      ))}

      <div style={{ display:"flex", justifyContent:"center", marginTop:24 }}>
        <Pagination count={20} page={page} onChange={(_,v) => setPage(v)} color="primary" />
      </div>
    </Container>
  );
}