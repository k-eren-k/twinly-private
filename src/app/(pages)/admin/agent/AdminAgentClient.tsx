"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  executeAdminAgentCommand,
  fetchAdminGitHubRepos,
  commitAdminAgentChanges,
  type AdminAgentResponse,
  type AdminAgentRepo,
} from "@/app/actions/admin-agent";
import { Zap, Loader2, TerminalSquare, CheckCircle2, AlertTriangle } from "lucide-react";

const defaultPrompt = `Repo içinde bir hata veya eksik bulup düzelt. Mevcut kodu kullanarak yeni dosya gerekiyorsa oluştur.`;

export function AdminAgentClient() {
  const [command, setCommand] = useState(defaultPrompt);
  const [result, setResult] = useState<AdminAgentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [githubToken, setGithubToken] = useState("");
  const [repos, setRepos] = useState<AdminAgentRepo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<AdminAgentRepo | null>(null);
  const [repoLoading, setRepoLoading] = useState(false);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [commitMessage, setCommitMessage] = useState("AI agent değişiklikleri");
  const [commitResult, setCommitResult] = useState<string | null>(null);
  const [commitLoading, setCommitLoading] = useState(false);

  const runCommand = async () => {
    if (!command.trim()) {
      setError("Lütfen bir komut girin.");
      return;
    }

    if (!selectedRepo) {
      setError("Önce bağlanacak bir GitHub repo seçmelisiniz.");
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const response = await executeAdminAgentCommand(command.trim(), selectedRepo.fullName);
      setResult(response);
    } catch (err: any) {
      setError(err?.message || "AI Agent isteği başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  const loadGitHubRepos = async () => {
    if (!githubToken.trim()) {
      setRepoError("Lütfen GitHub erişim belirteci girin.");
      return;
    }

    setRepoError(null);
    setRepoLoading(true);
    setRepos([]);
    setSelectedRepo(null);

    try {
      const repoList = await fetchAdminGitHubRepos(githubToken.trim());
      setRepos(repoList);
      setSelectedRepo(repoList[0] ?? null);
      if (!repoList.length) {
        setRepoError("Bağlı GitHub reposu bulunamadı.");
      }
    } catch (err: any) {
      setRepoError(err?.message || "GitHub reposu yüklenirken hata oluştu.");
    } finally {
      setRepoLoading(false);
    }
  };

  const commitChanges = async () => {
    setCommitResult(null);
    setCommitLoading(true);

    try {
      const response = await commitAdminAgentChanges(commitMessage);
      setCommitResult(response.message);
    } catch (err: any) {
      setCommitResult(err?.message || "Commit işlemi başarısız oldu.");
    } finally {
      setCommitLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-zinc-800/70 bg-zinc-950/70 p-6 shadow-2xl shadow-black/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-3xl bg-blue-500/10 text-blue-300 grid place-items-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">AI Agent</h2>
            <p className="text-sm text-zinc-400">Bu panelde repo içinde hata bulma, düzeltme ve yeni dosya ekleme işlemlerini otomatikleştirebilirsiniz.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900 p-4">
            <h3 className="text-sm font-semibold text-white mb-3">GitHub Repo Bağlantısı</h3>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <label htmlFor="github-token" className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                  GitHub Erişim Belirteci
                </label>
                <input
                  id="github-token"
                  type="password"
                  value={githubToken}
                  onChange={(event) => setGithubToken(event.target.value)}
                  className="w-full rounded-3xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  placeholder="ghp_..."
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button onClick={loadGitHubRepos} disabled={repoLoading || !githubToken.trim()} className="w-full sm:w-auto">
                  {repoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Repo listesi getir"}
                </Button>
                <div className="text-sm text-zinc-400">
                  {selectedRepo ? `Seçili repo: ${selectedRepo.fullName}` : "Henüz repo seçilmedi."}
                </div>
              </div>

              {repos.length > 0 ? (
                <div className="grid gap-2">
                  <label htmlFor="repo-select" className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                    Repo seç
                  </label>
                  <select
                    id="repo-select"
                    className="w-full rounded-3xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    value={selectedRepo?.id ?? ""}
                    onChange={(event) => {
                      const repo = repos.find((repo) => repo.id === Number(event.target.value));
                      setSelectedRepo(repo ?? null);
                    }}
                  >
                    {repos.map((repo) => (
                      <option key={repo.id} value={repo.id}>
                        {repo.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {selectedRepo ? (
                <div className="rounded-3xl border border-zinc-800/70 bg-zinc-950 p-4 text-sm text-zinc-300">
                  <p className="font-medium text-zinc-200">Repo Açıklaması</p>
                  <p className="mt-2 text-zinc-400">{selectedRepo.description || "Açıklama yok."}</p>
                </div>
              ) : null}

              {repoError ? (
                <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
                  <p>{repoError}</p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900 p-4">
            <label htmlFor="agent-command" className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2 block">
              Komut
            </label>
            <textarea
              id="agent-command"
              rows={5}
              className="w-full resize-none rounded-3xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              value={command}
              onChange={(event) => setCommand(event.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <strong>Hata:</strong>
              </div>
              <p className="mt-2 text-red-200">{error}</p>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">AI Agent repoya bağlı çalışır ve gerektiğinde dosya değişikliği uygular.</p>
            <Button onClick={runCommand} disabled={loading} className="w-full sm:w-auto">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TerminalSquare className="w-4 h-4" />}
              {loading ? "Çalıştırılıyor..." : "Agent'ı çalıştır"}
            </Button>
          </div>
        </div>
      </section>

      {result ? (
        <section className="rounded-3xl border border-zinc-800/70 bg-zinc-950/70 p-6 shadow-2xl shadow-black/20">
          <div className="flex items-center gap-3 mb-4">
            {result.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            )}
            <h3 className="text-lg font-semibold text-white">Sonuç</h3>
          </div>

          <div className="space-y-4 text-sm text-zinc-300">
            <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900 p-4">
              <p className="text-zinc-200 font-medium">AI mesajı</p>
              <p className="mt-2 whitespace-pre-line">{result.message}</p>
            </div>

            {result.patches && result.patches.length > 0 ? (
              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900 p-4">
                <p className="text-zinc-200 font-medium">Uygulanan değişiklikler</p>
                <ul className="mt-3 space-y-2 text-sm text-zinc-300">
                  {result.patches.map((patch, index) => (
                    <li key={`${patch.path}-${index}`} className="rounded-2xl bg-zinc-950/80 border border-zinc-800/70 p-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-medium text-white">{patch.path}</span>
                        <span className="rounded-full bg-zinc-800 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-zinc-400">{patch.operation}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="rounded-3xl border border-zinc-800/70 bg-zinc-950/70 p-6 shadow-2xl shadow-black/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-3xl bg-emerald-500/10 text-emerald-300 grid place-items-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Commit ve Kaydet</h2>
            <p className="text-sm text-zinc-400">AI agent tarafından yapılan değişiklikleri yerel repo içinde commit edin.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-2">
            <label htmlFor="commit-message" className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              Commit mesajı
            </label>
            <input
              id="commit-message"
              type="text"
              value={commitMessage}
              onChange={(event) => setCommitMessage(event.target.value)}
              className="w-full rounded-3xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">Değişiklikleri commit ederek kayıt altına alın.</p>
            <Button onClick={commitChanges} disabled={commitLoading} className="w-full sm:w-auto">
              {commitLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Oluştur"}
            </Button>
          </div>

          {commitResult ? (
            <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900 p-4 text-sm text-zinc-300">
              <p className="text-zinc-200 font-medium">Commit sonucu</p>
              <p className="mt-2 whitespace-pre-line">{commitResult}</p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
