const CONTACT_INK_SETTLE_S = 2;

export class ContactInk {
  page: HTMLElement;
  onChanged: () => void;
  canvas = document.createElement("canvas");
  pen = this.canvas.getContext("2d")!;
  until = 0;
  frame = 0;

  constructor(page: HTMLElement, onChanged: () => void) {
    this.page = page;
    this.onChanged = onChanged;
    addEventListener("resize", () => this.draw());
    let wasLoading = document.body.classList.contains("is-loading");
    new MutationObserver(() => {
      const loading = document.body.classList.contains("is-loading");
      if (wasLoading && !loading) this.moving();
      wasLoading = loading;
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  moving(): void {
    this.until = performance.now() + CONTACT_INK_SETTLE_S * 1000;
    if (this.frame) return;
    const tick = () => {
      this.draw();
      this.frame = performance.now() < this.until ? requestAnimationFrame(tick) : 0;
    };
    tick();
  }

  draw(): void {
    const [w, h] = [innerWidth, innerHeight];
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.pen.fillStyle = "#fff";
    this.pen.fillRect(0, 0, w, h);
    this.drawWords(this.pen, 1);
    this.onChanged();
  }

  drawWords(ctx: CanvasRenderingContext2D, scale: number): void {
    const viewW = innerWidth;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    for (const item of this.page.querySelectorAll<HTMLElement>(".ct-label, .ct-big")) {
      const span = item.firstElementChild as HTMLElement | null;
      if (!span) continue;
      const boxRect = item.getBoundingClientRect();
      const spanRect = span.getBoundingClientRect();
      const style = getComputedStyle(span);
      ctx.save();
      const fs = parseFloat(style.fontSize);
      ctx.beginPath();
      ctx.rect(0, boxRect.top - 0.1 * fs, viewW, boxRect.height + 0.3 * fs);
      ctx.clip();
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
      ctx.fillStyle = style.color;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText((span.textContent ?? "").toUpperCase(), spanRect.left, spanRect.top + spanRect.height / 2);
      ctx.restore();
    }
    ctx.restore();
  }
}
