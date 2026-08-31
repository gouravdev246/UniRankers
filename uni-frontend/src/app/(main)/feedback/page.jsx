import Feedback from "@/components/miscellaneous/feedback";

export const metadata = {
  title: "Feedback & Bug Report | UniRankers",
  description:
    "Share feedback, suggest features, or report bugs to help improve UniRankers.",
};

export default function FeedbackPage() {
  return (
    <div className="flex-1 flex items-start justify-center w-full">
      <Feedback />
    </div>
  );
}
