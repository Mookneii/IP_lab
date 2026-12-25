
import { ref } from "vue";
import { API_URL } from "./api";
import { useJobsStore } from "./stores/jobs";
import type { PrintJob } from "./types";

export type LiveStatus = "connecting" | "live" | "reconnecting";

export type LiveSource = Pick<EventSource, "addEventListener" | "close">;
export type SourceFactory = (url: string) => LiveSource;

const defaultFactory: SourceFactory = url => new EventSource(url);

export function startLive(createSource: SourceFactory = defaultFactory) {
  const jobs = useJobsStore();
  const status = ref<LiveStatus>("connecting");
  const source = createSource(`${API_URL}/jobs/stream`);

  // D1: Receive job updates
  source.addEventListener("job", e => {
    const job = JSON.parse(
      (e as MessageEvent<string>).data
    ) as PrintJob;

    jobs.upsert(job);
  });

  // D2: Remove deleted jobs
  source.addEventListener("removed", e => {
    const data = JSON.parse(
      (e as MessageEvent<string>).data
    ) as { id: number };

    jobs.remove(data.id);
  });

  // D3: Stream connected
  source.addEventListener("open", () => {
    status.value = "live";
    void jobs.load();
  });

  // D4: Connection error
  source.addEventListener("error", () => {
    status.value = "reconnecting";
  });

  return { status, stop: () => source.close() };
}
