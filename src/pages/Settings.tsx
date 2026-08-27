import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, Download, KeyRound, Lock, Moon, Sun, SunMoon, Upload } from "lucide-react";
import type { GatePaper, UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useAppContext } from "@/context/AppContext";
import { useAppUnlock } from "@/hooks/useAppUnlock";
import { useIdentity } from "@/hooks/useIdentity";
import { useTheme } from "@/hooks/useTheme";
import { downloadFile, toCsv } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";
import { cn } from "@/lib/utils";

export default function Settings() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, actions } = useUser(userId as UserId);
  const { state, updateSettings, clearAllData, loadDemoData, importState, exportState } = useAppContext();
  const { theme, setTheme } = useTheme();
  const { isOwner } = useIdentity();
  const { lock, changePassword } = useAppUnlock();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editable = isOwner(userId as UserId);

  const [paper, setPaper] = useState<GatePaper>(data.profile.paper);
  const [examYear, setExamYear] = useState(data.profile.examYear);
  const [examDateDA, setExamDateDA] = useState(state.settings.examDateDA);
  const [examDateCS, setExamDateCS] = useState(state.settings.examDateCS);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const saveProfile = () => {
    actions.updateProfile({ paper, examYear });
  };

  const saveExamDates = () => {
    updateSettings((s) => ({ ...s, examDateDA, examDateCS }));
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);
    const result = await changePassword(currentPassword, newPassword);
    if (!result.ok) {
      setPasswordError(result.error ?? "Something went wrong.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPasswordSuccess(true);
    setTimeout(() => setPasswordSuccess(false), 3000);
  };

  const handleExportJson = () => {
    downloadFile(`gate-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`, exportState(), "application/json");
  };

  const handleExportCsv = (dataset: "tasks" | "mocks") => {
    const rows = data[dataset] as unknown as Record<string, unknown>[];
    downloadFile(`${data.profile.id}-${dataset}.csv`, toCsv(rows), "text/csv");
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await importState(String(reader.result));
        setImportError(null);
        setImportSuccess(true);
        setTimeout(() => setImportSuccess(false), 3000);
      } catch (err) {
        setImportError(err instanceof Error ? err.message : "Failed to import file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleClear = () => {
    if (window.confirm("Clear ALL data for all three friends — subjects, tasks, mocks and goals? This cannot be undone.")) {
      clearAllData();
    }
  };

  const handleLoadDemo = () => {
    if (window.confirm("Replace all current data with sample demo data for all three friends? This cannot be undone.")) {
      loadDemoData();
    }
  };

  const handleLock = () => {
    lock();
    navigate("/");
  };

  const themeOptions: { value: "light" | "dark" | "system"; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: SunMoon },
  ];

  return (
    <div className="space-y-6">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage your paper, goals, appearance, and data.</p>
      </div>

      {editable && (
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>GATE Paper</Label>
              <Select value={paper} onChange={(e) => setPaper(e.target.value as GatePaper)}>
                <option value="DA">DA — Data Science & AI</option>
                <option value="CS">CS — Computer Science & IT</option>
              </Select>
            </div>
            <div>
              <Label>Exam Year</Label>
              <Input type="number" value={examYear} onChange={(e) => setExamYear(Number(e.target.value))} />
            </div>
            {paper !== data.profile.paper && (
              <p className="sm:col-span-2 flex items-center gap-1.5 text-xs text-warning">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Switching papers loads a different syllabus — existing subject progress for {data.profile.paper} stays saved but won't map to {paper} topics.
              </p>
            )}
            <div className="sm:col-span-2">
              <Button onClick={saveProfile}>Save Profile</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>GATE Exam Dates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground">
            DA and CS are held on different days — each paper's countdown uses its own date, shared with everyone
            taking that paper.
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <Label>DA Exam Date</Label>
              <Input type="date" value={examDateDA} onChange={(e) => setExamDateDA(e.target.value)} />
            </div>
            <div>
              <Label>CS Exam Date</Label>
              <Input type="date" value={examDateCS} onChange={(e) => setExamDateCS(e.target.value)} />
            </div>
            <Button onClick={saveExamDates}>Save Dates</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {themeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  theme === opt.value ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-accent",
                )}
              >
                <opt.icon className="h-4 w-4" />
                {opt.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground">
            One shared password unlocks the app for Venky, Shankar, and Ramu. Changing it updates it for everyone —
            you'll all need the new one next time you unlock on a browser you're not already signed into.
          </p>
          <form onSubmit={handleChangePassword} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>Current Password</Label>
              <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            </div>
            <div>
              <Label>New Password</Label>
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
            {passwordError && <p className="text-xs text-destructive sm:col-span-2">{passwordError}</p>}
            {passwordSuccess && <p className="text-xs text-success sm:col-span-2">Password changed for everyone.</p>}
            <div className="sm:col-span-2">
              <Button type="submit" variant="outline" className="gap-1.5">
                <KeyRound className="h-4 w-4" /> Change Shared Password
              </Button>
            </div>
          </form>
          <div className="border-t border-border pt-4">
            <p className="mb-2 text-xs text-muted-foreground">
              Signed in as {data.profile.name}'s identity on this browser (or viewing read-only).
            </p>
            <Button variant="outline" className="gap-1.5" onClick={handleLock}>
              <Lock className="h-4 w-4" /> Lock App
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-1.5" onClick={handleExportJson}>
              <Download className="h-4 w-4" /> Export All Data (JSON)
            </Button>
            <Button variant="outline" className="gap-1.5" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" /> Import Data (JSON)
            </Button>
            <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </div>
          {importError && <p className="text-xs text-destructive">{importError}</p>}
          {importSuccess && <p className="text-xs text-success">Data imported successfully.</p>}

          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Export {data.profile.name}'s data as CSV</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => handleExportCsv("tasks")}>
                Tasks
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleExportCsv("mocks")}>
                Mock Tests
              </Button>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="mb-2 text-xs font-medium text-destructive">Danger Zone</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="destructive" onClick={handleClear}>
                Clear All Data
              </Button>
              <Button variant="outline" onClick={handleLoadDemo}>
                Load Demo Data
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              "Clear All Data" wipes everything to a blank slate for all three friends. "Load Demo Data" fills in sample
              progress instead, useful for trying the app out. Neither one changes the shared password or exam dates.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
