import { ScreenshotButton } from "./screenshot-button";

interface Props {
  totalFeeds: number;
  totalInspirations: number;
}

export function DailyHeader({ totalFeeds, totalInspirations }: Props) {
  const today = new Date();
  const weekdays = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
  ];

  return (
    <div className="mb-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-serif tracking-wider">
            每日 AI 灵感日报
          </h1>
          <p className="text-stone-500 mt-1 font-serif">
            {today.getFullYear()}年{today.getMonth() + 1}月{today.getDate()}日 ·{" "}
            {weekdays[today.getDay()]}
          </p>
        </div>
        <ScreenshotButton />
      </div>
      <div className="newspaper-divider" />
    </div>
  );
}
