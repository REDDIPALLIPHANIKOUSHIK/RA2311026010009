"use client";
import { useEffect, useState } from "react";
import { Container, Typography, Chip, Card, CardContent, CircularProgress, TextField, Button } from "@mui/material";
import Link from "next/link";

const API_URL = "http://20.207.122.201/evaluation-service/notifications";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwcjQ4NDhAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwMzE2NCwiaWF0IjoxNzc3NzAyMjY0LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiYmNkMzZhMGEtY2Y2ZC00NDMxLWJmNDEtOGE2OGU2MmQ3ZjJjIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoicmVkZGlwYWxsaSBwaGFuaSBrb3VzaGlrIiwic3ViIjoiMTA0ZmUxYjMtOTI1NS00MzNhLTkzMTAtMmNjMDhjOTdkYjA3In0sImVtYWlsIjoicHI0ODQ4QHNybWlzdC5lZHUuaW4iLCJuYW1lIjoicmVkZGlwYWxsaSBwaGFuaSBrb3VzaGlrIiwicm9sbE5vIjoicmEyMzExMDI2MDEwMDA5IiwiYWNjZXNzQ29kZSI6IlFrYnB4SCIsImNsaWVudElEIjoiMTA0ZmUxYjMtOTI1NS00MzNhLTkzMTAtMmNjMDhjOTdkYjA3IiwiY2xpZW50U2VjcmV0IjoiZnVIQ3ptWU5TbnhtUGFFWiJ9.cCLNlZm3D92e2imFvewcCvpvmXRJtGERWu9GVcAjrfs";

interface Notif { ID: string; Type: string; Message: string; Timestamp: string; }

function getWeight(t: string) { return t === "Placement" ? 3 : t === "Result" ? 2 : 1; }
function getScore(n: Notif) { return getWeight(n.Type) * 1e12 + new Date(n.Timestamp).getTime(); }

export default function PriorityPage() {
  const [top, setTop] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [n, setN] = useState(10);
  const [filterType, setFilterType] = useState("");
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const stored = localStorage.getItem("viewedIds");
    if (stored) setViewedIds(new Set(JSON.parse(stored)));
  }, []);

  useEffect(() => {
    setLoading(true);
    const fetchAll = async () => {
      let all: Notif[] = [];
      for (let page = 1; page <= 120; page++) {
        const params = new URLSearchParams({ limit: "10", page: String(page) });
        if (filterType) params.append("notification_type", filterType);
        const res = await fetch(API_URL + "?" + params.toString(), { headers: { Authorization: "Bearer " + TOKEN } });
        const data = await res.json();
        const notifs = data.notifications || [];
        if (!notifs.length) break;
        all = [...all, ...notifs];
      }
      setTop(all.sort((a, b) => getScore(b) - getScore(a)).slice(0, n));
      setLoading(false);
    };
    fetchAll().catch(() => setLoading(false));
  }, [n, filterType]);

  const markViewed = (id: string) => {
    const updated = new Set(viewedIds).add(id);
    setViewedIds(updated);
    localStorage.setItem("viewedIds", JSON.stringify([...updated]));
  };

  const color = (t: string) => t === "Placement" ? "#d32f2f" : t === "Result" ? "#ed6c02" : "#0288d1";

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <Typography variant="h5" fontWeight="bold">⭐ Priority Inbox</Typography>
        <Link href="/" style={{ textDecoration: "none" }}>
          <Chip label="📢 All Notifications" clickable variant="outlined" />
        </Link>
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
        <TextField label="Top N" type="number" value={n} size="small" onChange={(e) => setN(Math.min(50, Math.max(1, Number(e.target.value))))} inputProps={{ min: 1, max: 50 }} sx={{ width: 120 }} />
        {["", "Placement", "Result", "Event"].map((type) => (
          <Button key={type} size="small" variant={filterType === type ? "contained" : "outlined"} onClick={() => setFilterType(type)}>{type || "All"}</Button>
        ))}
      </div>

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: 32 }}>
          <CircularProgress />
          <Typography color="text.secondary">Fetching all notifications...</Typography>
        </div>
      )}

      {!loading && top.map((notif, idx) => (
        <Card key={notif.ID} onClick={() => markViewed(notif.ID)} sx={{ mb: 2, cursor: "pointer", borderLeft: "4px solid " + (viewedIds.has(notif.ID) ? "#ccc" : color(notif.Type)), opacity: viewedIds.has(notif.ID) ? 0.65 : 1, "&:hover": { boxShadow: 3 } }}>
          <CardContent>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Chip label={"#" + (idx + 1)} size="small" variant="outlined" />
                <Typography variant="body1" fontWeight={viewedIds.has(notif.ID) ? "normal" : "bold"}>{notif.Message}</Typography>
                {!viewedIds.has(notif.ID) && <Chip label="NEW" color="success" size="small" />}
              </div>
              <Chip label={notif.Type} size="small" sx={{ bgcolor: color(notif.Type), color: "white" }} />
            </div>
            <Typography variant="caption" color="text.secondary">{new Date(notif.Timestamp).toLocaleString()}</Typography>
          </CardContent>
        </Card>
      ))}
    </Container>
  );
}