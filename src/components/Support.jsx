import { useState, useEffect, Fragment } from "react";
import { api } from "../services/api";

function FacilitiesPanel({ onChange }) {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    api
      .getSupportFacilities()
      .then(setFacilities)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const impersonate = async (f) => {
    if (!window.confirm(`Log in as the admin of "${f.name}"?`)) return;
    setBusyId(f.id);
    setError("");
    try {
      await api.impersonateFacility(f.id);
      await onChange();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (facilities.length === 0) return <p className="muted">No facilities exist yet.</p>;

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Staff</th>
              <th>Residents</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((f) => (
              <tr key={f.id}>
                <td>{f.name}</td>
                <td className="muted">{[f.city, f.state].filter(Boolean).join(", ") || "—"}</td>
                <td className="mono">{f.subscriptionTier}</td>
                <td>
                  <span className={`badge ${f.subscriptionStatus === "active" ? "badge-success" : "badge-danger"}`}>
                    {f.subscriptionStatus}
                  </span>
                </td>
                <td>{f.staffCount}</td>
                <td>{f.residentCount}</td>
                <td>
                  <button className="button sm" disabled={busyId === f.id} onClick={() => impersonate(f)}>
                    {busyId === f.id ? "Switching…" : "Log in as admin"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const COMPANY_STATUSES = ["pending", "active", "rejected"];
const DRIVER_STATUSES = ["pending", "approved", "rejected"];
const STATUS_BADGE = { pending: "badge-warning", active: "badge-success", approved: "badge-success", rejected: "badge-danger" };

function Field({ label, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}

function CompaniesPanel({ onChange }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    api
      .getSupportCompanies()
      .then(setCompanies)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (c, status) => {
    setBusyId(c.id);
    setError("");
    try {
      await api.vetCompany(c.id, status);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const impersonate = async (c) => {
    if (!window.confirm(`Log in as the admin of "${c.name}"?`)) return;
    setBusyId(c.id);
    setError("");
    try {
      await api.impersonateCompany(c.id);
      await onChange();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Permanently delete "${c.name}"? This can't be undone.`)) return;
    setBusyId(c.id);
    setError("");
    try {
      await api.deleteSupportCompany(c.id);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (companies.length === 0) return <p className="muted">No transportation companies have registered yet.</p>;

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>Domains</th>
              <th>Drivers</th>
              <th>Vetting</th>
              <th></th>
              <th></th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td className="muted">{[c.city, c.state].filter(Boolean).join(", ") || "—"}</td>
                <td>{c.domainCount}</td>
                <td>{c.driverCount}</td>
                <td>
                  <span className={`badge ${STATUS_BADGE[c.status] || "badge-neutral"}`}>{c.status}</span>
                </td>
                <td>
                  <select
                    className="input"
                    style={{ width: "auto" }}
                    value={c.status}
                    disabled={busyId === c.id}
                    onChange={(e) => setStatus(c, e.target.value)}
                  >
                    {COMPANY_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <button className="button sm" disabled={busyId === c.id} onClick={() => impersonate(c)}>
                    {busyId === c.id ? "Switching…" : "Log in as admin"}
                  </button>
                </td>
                <td>
                  {c.status === "rejected" && (
                    <button className="button danger sm" disabled={busyId === c.id} onClick={() => remove(c)}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="section-note" style={{ marginTop: "12px", marginBottom: 0 }}>
        Only "active" companies auto-join new drivers who sign in at a claimed email domain.
        Vetting a company doesn't vet its drivers — approve each driver separately below.
      </p>
    </>
  );
}

const EMPTY_VET = {
  status: "pending",
  criminalCheckProvider: "",
  criminalCheckDate: "",
  criminalCheckReference: "",
  drivingRecordProvider: "",
  drivingRecordDate: "",
  drivingRecordReference: "",
  exclusionScreeningDate: "",
  exclusionScreeningReference: "",
};

function vetFormFromDriver(d) {
  return {
    status: d.backgroundCheckStatus || "pending",
    criminalCheckProvider: d.criminalCheckProvider || "",
    criminalCheckDate: (d.criminalCheckDate || "").slice(0, 10),
    criminalCheckReference: d.criminalCheckReference || "",
    drivingRecordProvider: d.drivingRecordProvider || "",
    drivingRecordDate: (d.drivingRecordDate || "").slice(0, 10),
    drivingRecordReference: d.drivingRecordReference || "",
    exclusionScreeningDate: (d.exclusionScreeningDate || "").slice(0, 10),
    exclusionScreeningReference: d.exclusionScreeningReference || "",
  };
}

function VetForm({ data, onChange, onSubmit, onCancel, busy }) {
  const set = (k) => (e) => onChange({ ...data, [k]: e.target.value });
  return (
    <tr>
      <td colSpan={7}>
        <div className="panel" style={{ margin: "8px 0" }}>
          <div className="form-grid">
            <Field label="Decision">
              <select className="input" value={data.status} onChange={set("status")}>
                {DRIVER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>
          <p className="section-note" style={{ marginTop: 0 }}>
            Criminal background check (ORC 109.572) and BMV driving record are required before
            approving — OAC 5160-15-14 names both as separate checks.
          </p>
          <div className="form-grid">
            <Field label="Criminal check provider">
              <input className="input" placeholder="e.g. Ohio BCI&I / webcheck vendor" value={data.criminalCheckProvider} onChange={set("criminalCheckProvider")} />
            </Field>
            <Field label="Criminal check date">
              <input className="input" type="date" value={data.criminalCheckDate} onChange={set("criminalCheckDate")} />
            </Field>
            <Field label="Criminal check reference / case ID">
              <input className="input" value={data.criminalCheckReference} onChange={set("criminalCheckReference")} />
            </Field>
            <Field label="BMV driving record provider">
              <input className="input" placeholder="e.g. Ohio BMV" value={data.drivingRecordProvider} onChange={set("drivingRecordProvider")} />
            </Field>
            <Field label="BMV driving record date">
              <input className="input" type="date" value={data.drivingRecordDate} onChange={set("drivingRecordDate")} />
            </Field>
            <Field label="BMV driving record reference">
              <input className="input" value={data.drivingRecordReference} onChange={set("drivingRecordReference")} />
            </Field>
          </div>
          <p className="section-note" style={{ marginTop: 0 }}>
            OIG LEIE / SAM.gov exclusion screening — optional here, tracked separately since it
            needs rechecking on an ongoing basis rather than once at hire.
          </p>
          <div className="form-grid">
            <Field label="Exclusion screening date">
              <input className="input" type="date" value={data.exclusionScreeningDate} onChange={set("exclusionScreeningDate")} />
            </Field>
            <Field label="Exclusion screening reference">
              <input className="input" value={data.exclusionScreeningReference} onChange={set("exclusionScreeningReference")} />
            </Field>
          </div>
          <div className="row-actions">
            <button type="button" className="button" disabled={busy} onClick={onSubmit}>Save</button>
            <button type="button" className="button secondary" disabled={busy} onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </td>
    </tr>
  );
}

function DriversPanel() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [vettingId, setVettingId] = useState(null);
  const [vetForm, setVetForm] = useState(EMPTY_VET);

  const load = () =>
    api
      .getSupportDrivers()
      .then(setDrivers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const startVet = (d) => {
    setError("");
    setVetForm(vetFormFromDriver(d));
    setVettingId(d.id);
  };

  const submitVet = async () => {
    setBusyId(vettingId);
    setError("");
    try {
      await api.vetDriver(vettingId, {
        status: vetForm.status,
        criminalCheckProvider: vetForm.criminalCheckProvider,
        criminalCheckDate: vetForm.criminalCheckDate || null,
        criminalCheckReference: vetForm.criminalCheckReference,
        drivingRecordProvider: vetForm.drivingRecordProvider,
        drivingRecordDate: vetForm.drivingRecordDate || null,
        drivingRecordReference: vetForm.drivingRecordReference,
        exclusionScreeningDate: vetForm.exclusionScreeningDate || null,
        exclusionScreeningReference: vetForm.exclusionScreeningReference,
      });
      setVettingId(null);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (drivers.length === 0) return <p className="muted">No drivers yet.</p>;

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Phone</th>
              <th>Vehicle</th>
              <th>Roster status</th>
              <th>Vetting</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <Fragment key={d.id}>
                <tr>
                  <td>{d.firstName} {d.lastName}</td>
                  <td className="muted">{d.transportCompanyName || "Independent"}</td>
                  <td>{d.phone || "—"}</td>
                  <td>{d.vehicleType || "—"} {d.vehiclePlate ? `(${d.vehiclePlate})` : ""}</td>
                  <td className="muted">{d.status}</td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[d.backgroundCheckStatus] || "badge-neutral"}`}>
                      {d.backgroundCheckStatus}
                    </span>
                    {d.backgroundCheckStatus === "approved" && (
                      <div className="muted" style={{ fontSize: "12px", marginTop: "2px" }}>
                        Criminal: {d.criminalCheckDate ? d.criminalCheckDate.slice(0, 10) : "—"} · BMV: {d.drivingRecordDate ? d.drivingRecordDate.slice(0, 10) : "—"}
                      </div>
                    )}
                  </td>
                  <td>
                    <button
                      className="button secondary sm"
                      disabled={busyId === d.id}
                      onClick={() => (vettingId === d.id ? setVettingId(null) : startVet(d))}
                    >
                      {vettingId === d.id ? "Close" : "Vet"}
                    </button>
                  </td>
                </tr>
                {vettingId === d.id && (
                  <VetForm
                    data={vetForm}
                    onChange={setVetForm}
                    onSubmit={submitVet}
                    onCancel={() => setVettingId(null)}
                    busy={busyId === d.id}
                  />
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="section-note" style={{ marginTop: "12px", marginBottom: 0 }}>
        Only drivers marked "approved" (and roster status "active") can be assigned to rides by
        any facility. New drivers default to "pending" and aren't bookable until vetted here.
        Approving requires provider, date, and reference for both the criminal background check
        and the BMV driving record.
      </p>
    </>
  );
}

function AuditLogPanel() {
  const ACTION_LABELS = {
    impersonate_facility: "Logged in as facility admin",
    impersonate_company: "Logged in as company admin",
    exit_impersonation: "Exited impersonation",
    vet_driver: "Vetted driver",
    vet_company: "Vetted company",
    delete_company: "Deleted rejected company",
  };

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getAuditLog()
      .then(setEntries)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (entries.length === 0) return <p className="muted">No super-admin actions logged yet.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>When</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id}>
              <td className="muted">{new Date(e.createdAt).toLocaleString()}</td>
              <td>{e.actorEmail}</td>
              <td>{ACTION_LABELS[e.action] || e.action}</td>
              <td className="muted">{e.detail || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TABS = ["facilities", "companies", "drivers", "audit log"];

export default function Support({ onChange }) {
  const [tab, setTab] = useState("facilities");

  return (
    <div className="card">
      <h2>Support</h2>
      <p className="section-note">
        Platform staff view — every facility, transportation company, and driver across TrustedTransit.
      </p>
      <div className="row-actions" style={{ marginBottom: "16px" }}>
        {TABS.map((t) => (
          <button
            key={t}
            className={tab === t ? "button sm" : "button secondary sm"}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "facilities" && <FacilitiesPanel onChange={onChange} />}
      {tab === "companies" && <CompaniesPanel onChange={onChange} />}
      {tab === "drivers" && <DriversPanel />}
      {tab === "audit log" && <AuditLogPanel />}
    </div>
  );
}
