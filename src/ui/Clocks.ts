export function startClocks(): number {
  const update = () => {
    const now = new Date();
    document.querySelectorAll<HTMLElement>("[data-tz]").forEach((el) => {
      const tz = el.dataset.tz;
      if (!tz) return;
      const parts = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: tz,
      }).formatToParts(now);
      const getPart = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
      el.textContent = `${getPart("hour")}:${getPart("minute")}`;
      const ampm = document.querySelector<HTMLElement>(`[data-ampm="${tz}"]`);
      if (ampm) ampm.textContent = getPart("dayPeriod");
    });
  };
  update();
  return window.setInterval(update, 10000);
}
