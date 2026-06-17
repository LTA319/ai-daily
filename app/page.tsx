import { getFeeds, getInspirations } from "@/lib/storage";
import { shouldRefresh } from "@/lib/rss";
import { DailyHeader } from "@/components/daily-header";

export const dynamic = "force-dynamic";

export default async function DailyPage() {
  let feedsData = await getFeeds();

  // 首次访问或今天还没抓过 → 抓取
  if (shouldRefresh(feedsData)) {
    const { fetchAllFeeds } = await import("@/lib/rss");
    await fetchAllFeeds();
    feedsData = await getFeeds();
  }

  const inspirationsData = await getInspirations();
  const today = new Date().toISOString().slice(0, 10);

  const todayItems = feedsData.items.filter((i) =>
    i.publishedAt.startsWith(today)
  );
  const todayInspirations = inspirationsData.items.filter((i) =>
    i.collectedAt.startsWith(today)
  );

  // 按发布时间倒序
  todayItems.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const enItems = todayItems.filter((i) => i.lang === "en");
  const zhItems = todayItems.filter((i) => i.lang === "zh");

  return (
    <>
      <DailyHeader
        totalFeeds={todayItems.length}
        totalInspirations={todayInspirations.length}
      />

      <div id="daily-content">
        {/* 头条 + 今日收藏 双栏 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* 头条精选 */}
          {todayItems[0] && (
            <div className="md:col-span-2 border border-stone-300 p-6 rounded-lg bg-white">
              <p className="text-xs text-stone-400 uppercase tracking-widest mb-3">
                头条精选
              </p>
              <h2 className="text-2xl font-bold font-serif leading-snug mb-3">
                <a
                  href={todayItems[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-stone-600"
                >
                  {todayItems[0].title}
                </a>
              </h2>
              <p className="text-stone-600 leading-relaxed mb-4">
                {todayItems[0].summary}
              </p>
              <div className="flex items-center gap-3 text-sm text-stone-400">
                <span className="font-medium text-stone-700">
                  {todayItems[0].sourceName}
                </span>
                <span>
                  {new Date(todayItems[0].publishedAt).toLocaleTimeString(
                    "zh-CN",
                    { hour: "2-digit", minute: "2-digit" }
                  )}
                </span>
                <span className="text-xs bg-stone-100 px-2 py-0.5 rounded">
                  {todayItems[0].lang === "zh" ? "中文" : "EN"}
                </span>
              </div>
            </div>
          )}

          {/* 今日收藏 */}
          <div className="border border-stone-300 p-6 rounded-lg bg-white">
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-3">
              今日收藏
            </p>
            {todayInspirations.length === 0 ? (
              <p className="text-sm text-stone-400 italic">
                今天还没有收藏
                <br />
                去资讯流逛逛吧 →
              </p>
            ) : (
              <ul className="space-y-3">
                {todayInspirations.map((insp) => (
                  <li key={insp.id} className="text-sm border-b border-stone-100 pb-2 last:border-0">
                    <a
                      href={insp.feedItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-stone-600 block"
                    >
                      {insp.feedItem.title}
                    </a>
                    <div className="flex gap-1 mt-1">
                      {insp.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] bg-stone-100 px-1.5 py-0.5 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* 今日资讯 — 报纸分栏 */}
        <div className="border-t-2 border-stone-900 pt-6">
          <h3 className="font-serif text-lg font-bold mb-4">今日资讯</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 英文源 */}
            <div>
              <h4 className="font-serif text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 pb-2 border-b border-stone-300">
                English Sources
              </h4>
              {enItems.length === 0 ? (
                <p className="text-sm text-stone-400">暂无内容</p>
              ) : (
                <div className="space-y-3">
                  {enItems.map((item) => (
                    <div
                      key={item.id}
                      className="border-b border-stone-100 pb-3 last:border-0"
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:text-stone-600 leading-snug"
                      >
                        {item.title}
                      </a>
                      <div className="text-xs text-stone-400 mt-1">
                        {item.sourceName}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 中文源 */}
            <div>
              <h4 className="font-serif text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 pb-2 border-b border-stone-300">
                中文源
              </h4>
              {zhItems.length === 0 ? (
                <p className="text-sm text-stone-400">暂无内容</p>
              ) : (
                <div className="space-y-3">
                  {zhItems.map((item) => (
                    <div
                      key={item.id}
                      className="border-b border-stone-100 pb-3 last:border-0"
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:text-stone-600 leading-snug"
                      >
                        {item.title}
                      </a>
                      <div className="text-xs text-stone-400 mt-1">
                        {item.sourceName}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 页脚统计 */}
      <div className="newspaper-thin-divider" />
      <p className="text-center text-sm text-stone-400 font-serif">
        今日共收录 {todayItems.length} 条 AI 资讯 · {todayInspirations.length}{" "}
        条收藏
      </p>
    </>
  );
}
