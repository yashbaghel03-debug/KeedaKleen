import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, LogOut, Phone, MapPin } from "lucide-react";
import { api, formatApiErrorDetail } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLES = {
  new: "bg-[#996d38]/10 text-[#996d38] border-[#996d38]/30",
  confirmed: "bg-[#4a7c59]/10 text-[#4a7c59] border-[#4a7c59]/30",
  done: "bg-[#615243]/10 text-[#615243] border-[#615243]/30",
  cancelled: "bg-[#7c2d2d]/10 text-[#7c2d2d] border-[#7c2d2d]/30",
};

// Local YYYY-MM-DD. (Converting to a UTC ISO string shifts local dates back a day in IST.)
function ymd(d) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function parseDate(d) {
  const dt = new Date(`${d}T00:00:00`);
  return isNaN(dt) ? null : dt;
}

export default function OwnerDashboard() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthCursor, setMonthCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  useEffect(() => {
    if (user === false) navigate("/owner/login", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;
    api
      .get("/enquiries")
      .then(({ data }) => setEnquiries(data))
      .catch((err) => toast.error(formatApiErrorDetail(err.response?.data?.detail)))
      .finally(() => setLoading(false));
  }, [user]);

  const byDate = useMemo(() => {
    const map = {};
    for (const e of enquiries) {
      if (e.status === "cancelled") continue;
      (map[e.preferred_date] ||= []).push(e);
    }
    return map;
  }, [enquiries]);

  const calendar = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const first = new Date(year, month, 1);
    const startDay = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [monthCursor]);

  async function updateStatus(id, status) {
    try {
      const { data } = await api.patch(`/enquiries/${id}`, { status });
      setEnquiries((list) => list.map((e) => (e.id === id ? data : e)));
      toast.success(`Marked as ${status}.`);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    }
  }

  async function handleLogout() {
    await api.post("/auth/logout").catch(() => {});
    setUser(false);
    navigate("/owner/login", { replace: true });
  }

  if (user === null || user === false) {
    return (
      <div className="min-h-screen bg-[#F5F1E6] flex items-center justify-center">
        <span data-testid="dashboard-loading" className="text-xs uppercase tracking-[0.16em] text-[#996d38]">Loading…</span>
      </div>
    );
  }

  const todayStr = ymd(new Date());
  const upcoming = enquiries
    .filter((e) => e.preferred_date >= todayStr && e.status !== "done")
    .sort((a, b) => a.preferred_date.localeCompare(b.preferred_date));
  const monthLabel = monthCursor.toLocaleString("en-IN", { month: "long", year: "numeric" });

  return (
    <div data-testid="owner-dashboard" className="min-h-screen bg-[#F5F1E6] text-[#2b241d] antialiased">
      <header className="sticky top-0 z-50 bg-[#F5F1E6]/95 backdrop-blur-md border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 text-[#996d38]" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="14" stroke="#996d38" strokeWidth="1.5" />
              <path d="M11 10V22M11 16L15 11M11 16L15 21M17 10V22M17 16L21 11M17 16L21 21" stroke="#2b241d" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="flex flex-col">
              <span className="font-serif-display text-2xl font-bold tracking-tight leading-none">KeedaKleen</span>
              <span className="text-[10px] tracking-[0.14em] uppercase text-[#996d38] font-semibold">Dispatch Desk</span>
            </div>
          </div>
          <button type="button" data-testid="logout-btn" onClick={handleLogout} className="inline-flex items-center gap-2 border border-[#d1c2ad] hover:border-[#a87942] text-xs uppercase tracking-[0.14em] px-5 py-3 rounded transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-14">
        {/* CALENDAR */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif-display text-3xl" data-testid="calendar-heading">Appointment Calendar</h2>
            <div className="flex items-center gap-2">
              <button type="button" data-testid="cal-prev-btn" onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))} className="p-2 border border-[#d1c2ad] rounded hover:border-[#a87942] transition-colors" aria-label="Previous month">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span data-testid="cal-month-label" className="text-xs uppercase tracking-[0.14em] text-[#615243] w-36 text-center">{monthLabel}</span>
              <button type="button" data-testid="cal-next-btn" onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))} className="p-2 border border-[#d1c2ad] rounded hover:border-[#a87942] transition-colors" aria-label="Next month">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-px bg-[#e9e1d3] border border-[#e9e1d3] rounded-lg overflow-hidden">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="bg-[#f6f1e8] text-[10px] uppercase tracking-[0.14em] text-[#996d38] font-semibold text-center py-2">{d}</div>
            ))}
            {calendar.map((day, i) => {
              if (!day) return <div key={`x-${i}`} className="bg-[#fcfaf6] min-h-[96px]" />;
              const key = ymd(day);
              const dayEnquiries = byDate[key] || [];
              const isToday = key === todayStr;
              return (
                <div key={key} data-testid={`cal-day-${key}`} className={`bg-[#fcfaf6] min-h-[96px] p-2 ${isToday ? "ring-2 ring-inset ring-[#996d38]" : ""}`}>
                  <span className={`text-xs font-semibold ${isToday ? "text-[#996d38]" : "text-[#615243]"}`}>{day.getDate()}</span>
                  <div className="mt-1 space-y-1">
                    {dayEnquiries.map((e) => (
                      <div key={e.id} data-testid={`cal-visit-${e.id}`} className={`text-[10px] px-1.5 py-1 rounded border truncate ${STATUS_STYLES[e.status] || STATUS_STYLES.new}`} title={`${e.name} — ${e.treatment_type}`}>
                        {e.name} · {e.preferred_slot.split(" ")[0]}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ENQUIRIES */}
        <section>
          <h2 className="font-serif-display text-3xl mb-6" data-testid="enquiries-heading">Enquiries</h2>
          {loading ? (
            <p data-testid="enquiries-loading" className="text-xs text-[#716252]">Loading enquiries…</p>
          ) : enquiries.length === 0 ? (
            <div data-testid="enquiries-empty" className="p-8 bg-[#f6f1e8] border border-[#e5dcd0] rounded-lg text-center">
              <p className="text-xs text-[#716252]">No enquiries yet. New visit requests from the website will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {enquiries.map((e) => (
                <article key={e.id} data-testid={`enquiry-${e.id}`} className="bg-[#f6f1e8] border border-[#e5dcd0] rounded-lg p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-4">
                    <h3 className="font-serif-display text-lg font-bold">{e.name}</h3>
                    <a href={`tel:${e.phone}`} data-testid={`enquiry-phone-${e.id}`} className="inline-flex items-center gap-1.5 text-xs text-[#996d38] font-semibold mt-1">
                      <Phone className="w-3 h-3" /> {e.phone}
                    </a>
                    <p className="text-xs text-[#615243] mt-2 inline-flex items-start gap-1.5">
                      <MapPin className="w-3 h-3 mt-0.5 shrink-0" /> {e.address}
                    </p>
                  </div>
                  <div className="md:col-span-4 text-xs text-[#615243] space-y-1">
                    <p><span className="font-semibold text-[#2b241d]">Treatment:</span> {e.treatment_type}</p>
                    <p><span className="font-semibold text-[#2b241d]">Visit:</span> {e.preferred_date} — {e.preferred_slot}</p>
                    {e.reschedule_requested_at && (
                      <p data-testid={`enquiry-rescheduled-${e.id}`} className="text-[#996d38] font-semibold">Reschedule requested {new Date(e.reschedule_requested_at).toLocaleString("en-IN")}</p>
                    )}
                    <p><span className="font-semibold text-[#2b241d]">Received:</span> {new Date(e.created_at).toLocaleString("en-IN")}</p>
                  </div>
                  <div className="md:col-span-4 flex md:justify-end items-center gap-2">
                    <span data-testid={`enquiry-status-${e.id}`} className={`text-[10px] uppercase tracking-[0.14em] font-bold px-3 py-1.5 rounded border ${STATUS_STYLES[e.status] || STATUS_STYLES.new}`}>{e.status}</span>
                    <select
                      data-testid={`enquiry-status-select-${e.id}`}
                      value={e.status}
                      onChange={(ev) => updateStatus(e.id, ev.target.value)}
                      className="bg-[#fcfaf6] border border-[#d8ccbc] text-[#2b241d] text-xs px-3 py-2 rounded outline-none"
                      aria-label="Update status"
                    >
                      <option value="new">New</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="done">Done</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
