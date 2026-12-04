import { errorAlert, successAlert } from "@/features/global/ui-classes";
export default function PageFeedback({ error, notice }: { error?: string; notice?: string }) {
  return (
    <>
      {error && <div role="alert" className={errorAlert}>{error}</div>}
      {notice && <div role="status" className={successAlert}>{notice}</div>}
    </>
  );
}
