"""Record MotionCare's full customer, workshop and manager story as one captioned video.

    python -m pip install playwright        (plus imageio-ffmpeg if FFmpeg is not on PATH)
    python -m playwright install chromium
    python record_full_workflow.py

Writes to ../assets/videos/:  motioncare_full_workflow.webm, motioncare_full_workflow.mp4, chapters.txt

By default the script starts its own copy of the site with a freshly seeded throwaway
database and deletes it afterwards, so db.sqlite3 and media/ are never opened. That copy
runs on a demo clock: the visit is booked at 08:45 and the car arrives at 15:00 the same day.

--base-url http://127.0.0.1:8000 records a server that is already running, on the real
clock. It leaves one completed visit, one used part and one flash offer in that database.
"""
from __future__ import annotations

import argparse
import asyncio
import base64
import io
import json
import os
import re
import secrets
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT.parent / "assets" / "videos"
NAME = "motioncare_full_workflow"
SIZE = {"width": 1280, "height": 720}
FPS = 30
TBILISI = timezone(timedelta(hours=4))
SLOT, PEAK_SLOT = "15:00", "09:30"
FINDING = {
    "title": "წინა სამუხრუჭე ხუნდები",
    "description": "ხუნდები გაცვეთილია. გირჩევთ ორივე მხარეს შეცვლას.",
    "part_cost": "160", "labor_cost": "60", "minutes": "35",
}
CHAPTERS = [
    "First-visit welcome and onboarding · გზამკვლევი",
    "Booking and peak-hour load balancing · დაჯავშნა",
    "Customer live service tracker · სტატუსი",
    "Workshop: 25 bays, diagnostics and a finding · სახელოსნო",
    "Customer report and 1-click approval · დადასტურება",
    "Checkout, pickup QR and NPS · გადახდა",
    "Manager dashboard and 1-click reaction · მენეჯერი",
    "KA | EN language switch · ენის შეცვლა",
]

# Captions, pointer and highlights live in one shadow root in the browser's top layer, so
# site styles, HTMX swaps and the modal guide cannot cover or restyle them.
OVERLAY = r"""
(() => {
  if (window.top !== window || window.mcDemo) return;
  const load = (key, fallback) => JSON.parse(sessionStorage.getItem('mc-demo-' + key) || fallback);
  const save = (key, value) => sessionStorage.setItem('mc-demo-' + key, JSON.stringify(value));
  const host = document.createElement('div');
  host.popover = 'manual';
  host.style.cssText = 'all:initial;position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;' +
    'margin:0;padding:0;border:0;background:transparent;overflow:hidden;pointer-events:none';
  const root = host.attachShadow({mode: 'open'});
  root.innerHTML = `<style>
    *{box-sizing:border-box;pointer-events:none}
    #hud{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;
      width:max-content;max-width:1180px;padding:11px 20px 11px 17px;border-radius:11px;border:1px solid #dfe4ea;
      background:rgb(255 255 255 / 93%);backdrop-filter:blur(9px);box-shadow:0 8px 28px rgb(15 23 42 / 15%);
      font:560 16.5px/1.45 Inter,NotoLocal,"Noto Sans Georgian",sans-serif;color:#0f172a;white-space:nowrap}
    #hud[hidden]{display:none}
    #hud b{display:flex;align-items:center;gap:9px;color:#0f766e;font-weight:680;font-size:14.5px;
      padding-right:13px;border-right:1px solid #dfe4ea}
    #hud b::before{content:"";width:9px;height:9px;border-radius:50%;background:#0d9488;box-shadow:0 0 0 4px #0d948822}
    #pointer{position:absolute;left:0;top:0;width:25px;height:30px;filter:drop-shadow(0 2px 3px rgb(15 23 42 / 35%))}
    .ring{position:absolute;width:30px;height:30px;margin:-15px;border:2.5px solid #0d9488;background:#0d948830;border-radius:50%}
    .spot{position:absolute;border:2.5px solid #0d9488;border-radius:11px;box-shadow:0 0 0 5px #0d948824}
    .spot.warm{border-color:#c2741b;box-shadow:0 0 0 5px #c2741b22}
    .spot em{position:absolute;right:-2px;top:calc(100% + 13px);padding:9px 17px;border-radius:9px;background:#0f766e;color:white;
      font:680 23px/1.3 Inter,NotoLocal,sans-serif;white-space:nowrap;box-shadow:0 6px 20px rgb(15 23 42 / 22%)}
  </style><div id="spots"></div><div id="hud" hidden><b></b><span></span></div>
  <svg id="pointer" viewBox="0 0 23 28"><path d="M2 2L20 16L12.5 16L17 25L12 27L7.5 17L2 22Z" fill="#0f172a" stroke="white" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const $ = id => root.getElementById(id);
  let at = load('at', '[1130,150]');
  const place = ([x, y]) => `translate(${x - 2}px,${y - 2}px)`;
  const caption = ({step, text}) => {
    $('hud').hidden = !text;
    $('hud').querySelector('b').textContent = step;
    $('hud').querySelector('span').textContent = text;
  };
  window.mcDemo = {
    raise() { if (host.matches(':popover-open')) host.hidePopover(); host.showPopover(); },
    say(step, text) {
      save('caption', {step, text}); caption({step, text});
      $('hud').animate([{opacity: 0, transform: 'translate(-50%,9px)'}, {opacity: 1, transform: 'translate(-50%,0)'}],
                       {duration: 300, easing: 'ease-out'});
    },
    async move(x, y) {
      const ms = Math.min(1000, 380 + Math.hypot(x - at[0], y - at[1]) * .75);
      const frames = [{transform: place(at)}, {transform: place([x, y])}];
      at = [x, y]; save('at', at); $('pointer').style.transform = place(at);
      await $('pointer').animate(frames, {duration: ms, easing: 'cubic-bezier(.45,.05,.25,1)'}).finished;
    },
    ring() {
      const ring = document.createElement('i');
      ring.className = 'ring'; ring.style.left = at[0] + 'px'; ring.style.top = at[1] + 'px';
      $('spots').append(ring);
      ring.animate([{transform: 'scale(.3)', opacity: 1}, {transform: 'scale(2.1)', opacity: 0}],
                   {duration: 700, easing: 'ease-out', fill: 'forwards'}).onfinish = () => ring.remove();
    },
    spot(rects, warm, label) {
      root.querySelectorAll('.spot').forEach(old => old.remove());
      for (const [x, y, w, h] of rects) {
        const box = document.createElement('div');
        box.className = 'spot' + (warm ? ' warm' : '');
        Object.assign(box.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'});
        if (label) box.append(Object.assign(document.createElement('em'), {textContent: label}));
        $('spots').append(box);
        box.animate([{opacity: 0, transform: 'scale(1.03)'}, {opacity: 1, transform: 'none'}], {duration: 280, easing: 'ease-out'});
      }
    },
  };
  addEventListener('pointerdown', () => window.mcDemo.ring(), true);
  const showModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () { showModal.call(this); window.mcDemo.raise(); };
  const attach = () => {
    if (!document.body) return false;
    // Room to scroll the end of a page clear of the caption bar.
    const room = document.createElement('style');
    room.textContent = 'body{padding-bottom:78px}';
    document.documentElement.append(room, host);
    $('pointer').style.transform = place(at);
    caption(load('caption', '{"step":"","text":""}'));
    host.showPopover();
    return true;
  };
  if (!attach()) {
    const wait = new MutationObserver(() => { if (attach()) wait.disconnect(); });
    wait.observe(document, {childList: true, subtree: true});
  }
})();
"""

# Shift the page clock by the same amount as the demo server. The offset only ever grows.
BROWSER_CLOCK = r"""
(() => {
  window.mcOffset = Math.max(window.mcOffset ?? -Infinity, OFFSET);
  if (window.mcClock) return;
  window.mcClock = Date;
  window.Date = new Proxy(Date, {
    construct: (Real, args) => args.length ? new Real(...args) : new Real(Real.now() + window.mcOffset),
    get: (Real, key) => key === 'now' ? () => Real.now() + window.mcOffset : Reflect.get(Real, key),
  });
})();
"""


# --- Throwaway copy of the site -------------------------------------------------------

def run_django(args):
    """Child process: manage.py on the demo clock."""
    os.chdir(ROOT)
    sys.path.insert(0, str(ROOT))
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "motioncare.settings")
    from django.core.management import execute_from_command_line
    from django.utils import timezone as django_timezone

    real_now, clock = django_timezone.now, Path(os.environ["MOTIONCARE_DEMO_CLOCK"])
    # Patch before the models load, because field defaults keep a reference to this function.
    django_timezone.now = lambda: real_now() + timedelta(seconds=float(clock.read_text()))
    execute_from_command_line(["manage.py", *args])


class DemoSite:
    """A seeded copy with its own database, uploads and clock, all inside one temporary folder."""

    def __init__(self, folder: Path):
        self.folder, self.database, self.clock = folder, folder/"demo.sqlite3", folder/"clock.txt"
        self.day = datetime.now(TBILISI).date()
        self.offset = 0.0
        self.process = None
        self.env = {k: v for k, v in os.environ.items()
                    if k not in ("RENDER", "RENDER_EXTERNAL_HOSTNAME", "POSTGRES_DB", "CELERY_BROKER_URL")}
        self.env.update(SQLITE_PATH=str(self.database), MEDIA_ROOT=str(folder/"media"), DJANGO_DEBUG="1",
                        MOTIONCARE_DEMO="1", DJANGO_ALLOWED_HOSTS="127.0.0.1", PYTHONIOENCODING="utf-8",
                        MOTIONCARE_DEMO_CLOCK=str(self.clock))

    def set_time(self, clock: str):
        """Move the demo day to HH:MM. Seeded cars keep the same time left, as on a normal afternoon."""
        hour, minute = map(int, clock.split(":"))
        target = datetime(self.day.year, self.day.month, self.day.day, hour, minute, tzinfo=TBILISI)
        offset = (target-datetime.now(TBILISI)).total_seconds()
        draft = self.clock.with_suffix(".new")
        draft.write_text(str(offset))
        for attempt in range(50):
            try:
                draft.replace(self.clock)
                break
            except PermissionError:  # Windows: the server is reading the file right now.
                if attempt == 49:
                    raise
                time.sleep(.02)
        if self.process:
            db = sqlite3.connect(self.database, timeout=20)
            with db:
                db.execute("UPDATE operations_appointment SET eta=strftime('%Y-%m-%d %H:%M:%f', eta, ?) "
                           "WHERE sample_id IS NOT NULL AND status IN ('checkin','diagnostics','work','qc')",
                           (f"{offset-self.offset:+.3f} seconds",))
            db.close()
        self.offset = offset
        return offset

    def command(self, *args):
        return [sys.executable, str(Path(__file__).resolve()), "--django", *args]

    def start(self):
        self.set_time("08:45")
        for args in (("migrate", "-v0"), ("seed_motioncare",)):
            subprocess.run(self.command(*args), env=self.env, check=True, stdout=subprocess.DEVNULL)
        with socket.socket() as probe:
            try:
                probe.bind(("127.0.0.1", 8000))
            except OSError:  # Someone's server is there. Leave it alone.
                probe.close()
                with socket.socket() as other:
                    other.bind(("127.0.0.1", 0))
                    port = other.getsockname()[1]
            else:
                port = 8000
        self.log = (self.folder/"server.log").open("w")
        self.process = subprocess.Popen(self.command("runserver", f"127.0.0.1:{port}", "--noreload"),
                                        env=self.env, stdout=self.log, stderr=subprocess.STDOUT)
        return f"http://127.0.0.1:{port}"

    def stop(self):
        if self.process:
            self.process.terminate()
            self.process.wait(10)
            self.log.close()


def wait_for(url, seconds):
    until = time.monotonic()+seconds
    while True:
        try:
            with urllib.request.urlopen(url, timeout=3):
                return
        except (urllib.error.URLError, OSError) as exc:
            if time.monotonic() > until:
                raise RuntimeError(f"No MotionCare server answered at {url}: {exc}")
            time.sleep(.25)


# --- Camera ---------------------------------------------------------------------------

class Film:
    """Lossless screen frames with the browser's own timestamps, encoded once at the end."""

    def __init__(self, folder: Path):
        self.folder, self.frames, self.rolling = folder, [], False

    async def start(self, page):
        self.cdp = await page.context.new_cdp_session(page)
        self.cdp.on("Page.screencastFrame", self.receive)
        self.rolling = True
        await self.cdp.send("Page.startScreencast", {"format": "png", "maxWidth": SIZE["width"],
                                                     "maxHeight": SIZE["height"], "everyNthFrame": 1})

    def receive(self, event):
        if self.rolling:
            path = self.folder/f"{len(self.frames):06d}.png"
            path.write_bytes(base64.b64decode(event["data"]))
            self.frames.append((event["metadata"]["timestamp"], path))
        asyncio.ensure_future(self.acknowledge(event["sessionId"]))

    async def acknowledge(self, session):
        try:
            await self.cdp.send("Page.screencastFrameAck", {"sessionId": session})
        except Exception:
            if self.rolling:
                raise

    async def stop(self):
        self.end, self.rolling = time.time(), False
        await self.cdp.send("Page.stopScreencast")

    def encode(self, ffmpeg, start):
        """Repeat each frame until the next one, giving a constant frame rate in both files."""
        color = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
        tags = ["-an", "-vf", color, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
        webm, mp4 = self.folder/(NAME+".webm"), self.folder/(NAME+".mp4")
        process = subprocess.Popen(
            [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "png",
             "-framerate", str(FPS), "-i", "-",
             *tags, "-c:v", "libvpx-vp9", "-crf", "18", "-b:v", "0", "-deadline", "good", "-cpu-used", "5",
             "-row-mt", "1", "-tile-columns", "2", "-threads", "8", "-g", "150", str(webm),
             *tags, "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-g", "150", "-movflags", "+faststart", str(mp4)],
            stdin=subprocess.PIPE, stderr=subprocess.PIPE)
        index, image, loaded = 0, b"", -1
        try:
            for n in range(int((self.end-start)*FPS)):
                while index+1 < len(self.frames) and self.frames[index+1][0] <= start+n/FPS:
                    index += 1
                if index != loaded:
                    image, loaded = self.frames[index][1].read_bytes(), index
                process.stdin.write(image)
            process.stdin.close()
        except OSError:
            pass  # FFmpeg stopped early. Its own message is raised below.
        problem = process.stderr.read().decode("utf-8", "replace")
        if process.wait():
            raise RuntimeError("FFmpeg failed: "+problem[-1500:])
        return webm, mp4


class Camera:
    def __init__(self, page, base):
        self.page, self.base, self.step, self.marks, self.errors = page, base, "", [], []
        page.on("pageerror", lambda exc: self.errors.append(str(exc)))
        page.on("response", lambda r: self.errors.append(f"HTTP {r.status} {urlsplit(r.url).path}")
                if r.url.startswith(base) and r.status >= 400 else None)

    def find(self, selector):
        return self.page.locator(selector)

    async def pause(self, seconds):
        await self.page.wait_for_timeout(seconds*1000)

    def chapter(self, number):
        self.marks.append(time.time())
        self.step = f"ნაბიჯი {number}/{len(CHAPTERS)-1}" if number else "შესავალი"

    async def say(self, text, seconds=0.0, step=None):
        await self.page.evaluate("([s,t]) => mcDemo.say(s,t)", [step or self.step, text])
        await self.pause(seconds)

    async def settle(self, lang="ka"):
        from playwright.async_api import expect
        await self.page.wait_for_load_state("domcontentloaded")
        await expect(self.find("html")).to_have_attribute("lang", lang)
        await expect(self.find("main h1")).to_be_visible()
        await self.page.evaluate("document.fonts.ready.then(() => 1)")

    async def scroll(self, target, margin=95):
        """Smoothly bring an element (or a page offset) below the header. Return whether the page moved."""
        await self.clear()
        top = target if isinstance(target, (int, float)) else await target.evaluate(
            "(e, m) => e.getBoundingClientRect().top + scrollY - m", margin)
        moved = await self.page.evaluate("""async wanted => {
          const limit = document.documentElement.scrollHeight - innerHeight;
          const to = Math.round(Math.max(0, Math.min(wanted, limit)));
          if (Math.abs(to - scrollY) < 6) return false;
          scrollTo({top: to, behavior: 'smooth'});
          const until = performance.now() + 2500;
          while (Math.abs(scrollY - to) > 1 && performance.now() < until) await new Promise(requestAnimationFrame);
          return true;
        }""", top)
        await self.pause(.35 if moved else 0)
        return moved

    async def spot(self, *targets, warm=False, pad=7, label=""):
        rects = []
        for target in targets:
            box = await target.bounding_box()
            top = max(box["y"]-pad, 76)  # Never draw over the sticky header.
            rects.append([box["x"]-pad-4, top, box["width"]+2*pad+8, box["y"]+box["height"]+pad-top])
        await self.page.evaluate("([r,w,l]) => mcDemo.spot(r,w,l)", [rects, warm, label])

    async def clear(self):
        await self.page.evaluate("mcDemo.spot([])")

    async def move(self, x, y):
        await self.page.evaluate("([x,y]) => mcDemo.move(x,y)", [x, y])
        await self.page.mouse.move(x, y)

    async def aim(self, target):
        """Glide to the middle of an element, scrolling first if the header or caption bar covers it."""
        await target.wait_for(state="visible")
        box = await target.bounding_box()
        in_header = await target.evaluate("e => !!e.closest('.topbar,dialog')")
        if not in_header and (box["y"] < 80 or box["y"]+box["height"] > 640):
            await self.scroll(target, 330)
            box = await target.bounding_box()
        await self.move(box["x"]+box["width"]/2, box["y"]+box["height"]/2)

    async def click(self, target, seconds=.9, *, opens=False, lang="ka"):
        from playwright.async_api import expect
        await expect(target).to_be_enabled()
        await self.aim(target)
        await self.pause(.18)
        point = await target.evaluate("""e => { const b = e.getBoundingClientRect();
          return e.contains(document.elementFromPoint(b.x + b.width/2, b.y + b.height/2)) }""")
        if not point:
            raise RuntimeError(f"Something covers {target}")
        await self.page.mouse.down()
        await self.pause(.25)  # Let the ring show before the page changes.
        if opens:
            async with self.page.expect_navigation(wait_until="domcontentloaded"):
                await self.page.mouse.up()
            await self.settle(lang)
        else:
            await self.page.mouse.up()
        await self.pause(seconds)

    async def type(self, selector, text, delay=42):
        await self.click(self.find(selector), .1)
        await self.page.keyboard.press("Control+A")
        await self.page.keyboard.type(text, delay=delay)
        await self.pause(.25)

    async def choose(self, target, value, seconds=.8):
        """Native option lists are drawn by the OS and never reach the video, so set the value directly."""
        await self.aim(target)
        await self.page.evaluate("mcDemo.ring()")
        await target.select_option(value)
        await self.pause(seconds)

    async def hover_chart(self, selector, point, seconds=1.3):
        x, y = await self.find(selector).evaluate("""(el, i) => {
          const chart = Chart.getChart(el), p = chart.getDatasetMeta(0).data[i].getCenterPoint(), r = el.getBoundingClientRect();
          return [r.left + p.x * r.width / chart.width, r.top + p.y * r.height / chart.height];
        }""", point)
        await self.move(x, y)
        await self.page.wait_for_function("""([s, i]) => { const t = Chart.getChart(document.querySelector(s)).tooltip;
          return t.opacity > 0 && t.dataPoints?.[0]?.dataIndex === i }""", arg=[selector, point])
        await self.pause(seconds)


# --- Story ----------------------------------------------------------------------------

def brake_photo():
    """The sample brake photo that the seeded reports already show, as a JPEG upload."""
    from PIL import Image
    with Image.open(ROOT/"static"/"inspection.png") as sheet:
        half = sheet.width//2
        top, height = round(.15*(sheet.height-half/1.62)), round(half/1.62)
        data = io.BytesIO()
        sheet.crop((0, top, half, top+height)).convert("RGB").resize((1254, round(1254/1.62)), Image.LANCZOS).save(data, "JPEG", quality=93)
    return {"name": "brake-pads.jpg", "mimeType": "image/jpeg", "buffer": data.getvalue()}


async def kpis(cam):
    rows = await cam.find(".kpi").evaluate_all(
        "els => els.map(e => [e.querySelector('.kpi-name').innerText, e.querySelector('.kpi-main').innerText.replace(/\\s+/g,' ')])")
    if len(rows) != 5:
        raise RuntimeError("Expected five KPI cards")
    return rows


async def tell_story(cam, staff, site, set_time):
    from playwright.async_api import expect
    page, find = cam.page, cam.find
    plate = f"TB-{100+secrets.randbelow(900)}-{secrets.choice('ABCDE')}T"

    # Step 0. The guide opens by itself because localStorage is empty.
    cam.chapter(0)
    before = await kpis(cam)
    await cam.say("პირველი ვიზიტი: მოკლე გზამკვლევი სამივე როლს აღწერს", 3.4)
    await cam.click(find("#guide .btn.primary[data-close-guide=seen]"), 1.0)
    await expect(find("#guide")).to_be_hidden()

    # Step 1. Booking.
    cam.chapter(1)
    await cam.say("მომხმარებელი ჯავშნის ვიზიტს: ავტომობილი და საკონტაქტო მონაცემები")
    await cam.click(find(".roles a[href='/book/']"), 1.0, opens=True)
    for name, text in (("model", "Toyota RAV4"), ("plate", plate), ("name", "ნინო მაისურაძე"), ("phone", "+995 555 00 00 10")):
        await cam.type(f".booking input[name={name}]", text)
    more = page.get_by_role("button", name="გაგრძელება", exact=True)
    await cam.click(more, .5)
    await cam.say("ირჩევს სერვისს", .5)
    await cam.click(find("label.service-option").filter(has_text="ზეთისა და ფილტრების შეცვლა"), .8)
    await cam.click(more, .6)
    slots = find("button.slot")
    chosen = slots.filter(has_text=SLOT)
    if not await chosen.is_enabled():  # Real clock, late in the day.
        day = await find("input[name=day]").get_attribute("min")
        await cam.aim(find("input[name=day]"))
        await find("input[name=day]").fill((datetime.fromisoformat(day)+timedelta(days=1)).date().isoformat())
        await cam.pause(.8)
    await cam.scroll(find(".slot-grid"), 100)
    morning, afternoon = await slots.nth(0).bounding_box(), await slots.nth(7).bounding_box()
    late, last = await slots.nth(8).bounding_box(), await slots.nth(19).bounding_box()

    async def frame(a, b, warm):
        await page.evaluate("([r,w]) => mcDemo.spot(r,w)", [[[a["x"]-8, a["y"]-8, b["x"]+b["width"]-a["x"]+16,
                                                             b["y"]+b["height"]-a["y"]+16]], warm])
    await cam.say("დილის საათები გადატვირთულია: 09:00–13:00 სრული ფასით")
    await frame(morning, afternoon, True)
    peak = slots.filter(has_text=PEAK_SLOT)
    if await peak.is_enabled():
        await cam.click(peak, 2.0)
        await expect(find(".summary .total")).to_contain_text("180")
    else:
        await cam.pause(2.2)
    await cam.say("13:00-დან მოქმედებს −10% და ხარისხის უფასო კონტროლი")
    await frame(late, last, False)
    await cam.pause(2.0)
    await cam.say(f"მომხმარებელი ირჩევს {SLOT} (−10%) სლოტს")
    await cam.click(chosen, .6)
    await expect(find(".summary .total")).to_contain_text("162")
    await cam.clear()
    await cam.say("ფასი 180 ₾-დან 162 ₾-მდე შემცირდა, დასრულების დროც წინასწარ ჩანს")
    await cam.spot(find(".booking .summary"), pad=5)
    await cam.pause(2.4)
    await cam.click(find(".booking button[type=submit]"), .2, opens=True)

    # Step 2. Private tracker, updated live when reception accepts the car.
    cam.chapter(2)
    portal = urlsplit(page.url).path
    if not re.fullmatch(r"/portal/[0-9a-f-]{36}/", portal):
        raise RuntimeError(f"Booking did not open a private tracker: {portal}")
    reference = re.search(r"MC-\d+", await find(".page-heading .subhead").inner_text())[0]
    await cam.say("ჯავშანი მიღებულია: იხსნება პირადი ბმული, აპლიკაცია საჭირო არ არის", 2.6)
    await cam.scroll(find(".tracker"), 150)
    if site:
        await set_time("14:58")
    await staff.goto(cam.base+"/appointments/?status=booked&q="+plate)
    row = staff.locator("tbody tr").filter(has_text=reference)
    await expect(row).to_have_count(1)
    bay = await row.locator("select option:not([value=''])").first.get_attribute("value")
    await row.locator("select").select_option(bay)
    await row.locator("button[name=assign]").click()
    await staff.wait_for_url(f"**/workshop/{bay}/")
    await expect(find(".pipeline .active")).to_have_count(1, timeout=15000)
    arrival = f"{SLOT}: რეცეფციამ" if site else "რეცეფციამ"
    await cam.say(f"{arrival} ავტომობილი მიიღო. პოსტი და დრო ეკრანზე თავისით განახლდა")
    await cam.spot(find(".tracker .details > div").nth(0), find(".tracker .details > div").nth(1), find(".tracker .eta"))
    await cam.aim(find(".tracker .details > div").nth(0))
    await cam.pause(2.6)
    await cam.scroll(find(".safety"), 560)
    await cam.say("სახელოსნოში შესვლა საჭირო აღარ არის: მთელი პროცესი ეკრანზე ჩანს")
    await cam.spot(find(".safety"), pad=4)
    await cam.pause(2.4)
    await cam.clear()

    # Step 3. Workshop.
    cam.chapter(3)
    await cam.say("სახელოსნო: 25 პოსტი ერთ ეკრანზე, ექსპრეს (E) და რთული (C) ზონები")
    await cam.click(find(".roles a[href='/workshop/']"), .9, opens=True)
    await expect(find(".bay-card")).to_have_count(25)
    await cam.scroll(find(".board-toolbar"), 84)
    await cam.move(1235, 400)
    await cam.pause(2.2)
    card = find(f".bay-card[href='/workshop/{bay}/']")
    await expect(card).to_contain_text(reference)
    await cam.say(f"ჩვენი მომხმარებლის ავტომობილი დგას პოსტზე E-{int(bay):02d}")
    await cam.spot(card, pad=5)
    await cam.pause(1.5)
    await cam.click(card, 1.0, opens=True)
    await expect(find(".split h2").first).to_contain_text(plate)
    await cam.say("მექანიკოსი ერთი დაწკაპებით იწყებს დიაგნოსტიკას", .4)
    await cam.click(find("form:has(input[name=stage][value=checkin]) button"), .7, opens=True)
    await expect(find("input[name=stage]")).to_have_value("diagnostics")
    await cam.spot(find(".split .badge.diagnostics"), pad=5)
    await cam.pause(1.4)
    await cam.clear()
    await cam.say("პოულობს ხარვეზს და ამატებს აღწერას, ფოტოს, ნაწილსა და ფასს")
    form = "form[action$='/finding/'] "
    await cam.type(form+"[name=title]", FINDING["title"], 38)
    await cam.choose(find(form+"[name=severity]"), "critical", .5)
    await cam.type(form+"[name=description]", FINDING["description"], 20)
    async with page.expect_file_chooser() as chooser:
        await cam.click(find(form+".file-choice"), .1)
    await (await chooser.value).set_files(brake_photo())
    await cam.pause(.9)
    part = find(form+"[name=part]")
    await cam.choose(part, await part.locator("option").filter(has_text=FINDING["title"]).get_attribute("value"), .5)
    for name in ("part_cost", "labor_cost", "minutes"):
        await cam.type(f"{form}[name={name}]", FINDING[name], 70)
    await cam.say("უგზავნის მომხმარებელს დასადასტურებლად", .6)
    await cam.click(find(form+"button.primary"), .5, opens=True)
    await expect(find(".notice.success")).to_be_visible()
    await expect(find(".record .badge.pending")).to_have_count(1)
    await cam.pause(.6)
    await cam.scroll(find(".record").first, 330)
    await cam.spot(find(".record").nth(1), pad=5)
    await cam.pause(1.9)
    await cam.clear()

    # Step 4. Report and approval.
    cam.chapter(4)
    await cam.say("მომხმარებელი იმავე პირად ბმულს უბრუნდება")
    await cam.click(find(f".page-heading a[href='{portal}']"), 1.0, opens=True)
    await cam.click(find(".journey a[href$='/report/']"), .8, opens=True)
    await page.wait_for_function("document.querySelector('.finding .media')?.naturalWidth > 100")
    await expect(find("#report .text-link")).to_contain_text("162")
    await cam.say("ხედავს ფოტოს, მექანიკოსის აღწერას და ზუსტ ფასს სამუშაოს დაწყებამდე")
    await cam.pause(.9)
    await cam.scroll(find(".finding"), 95)
    await cam.spot(find(".finding"), pad=5)
    await cam.pause(2.4)
    await cam.clear()
    await cam.say("ადასტურებს ერთი დაწკაპებით", .3)
    await cam.click(find(".finding button[value=approved]"), .2)
    await expect(find(".finding .badge.approved")).to_be_visible()
    await expect(find("#report .text-link")).to_contain_text("382")
    await cam.spot(find(".finding .badge.approved"))
    await cam.pause(.9)
    await cam.scroll(find("#report"), 110)
    await cam.say("ჯამი მაშინვე გადაითვალა: 162 ₾ + 220 ₾ = 382 ₾")
    await cam.spot(find("#report .text-link"), label="162 ₾ → 382 ₾")
    await cam.pause(3.0)
    await cam.clear()

    # Step 5. The mechanic finishes in the background, then checkout, pass and rating.
    cam.chapter(5)
    await cam.say("მექანიკოსი ასრულებს სამუშაოს, მომხმარებელი კი სტატუსს პირდაპირ ადევნებს თვალს")

    async def advance(stage):
        await staff.goto(f"{cam.base}/workshop/{bay}/")
        await staff.locator(f"form:has(input[name=stage][value={stage}]) button").click()
        await staff.wait_for_load_state("domcontentloaded")
    await advance("diagnostics")
    await cam.click(find(".journey a[href$='/status/']"), .6, opens=True)
    await cam.scroll(find(".tracker"), 150)
    await expect(find(".pipeline .active")).to_have_count(3, timeout=15000)
    await cam.pause(.6)
    if site:
        await set_time("16:05")
    await advance("work")
    await expect(find(".pipeline .active")).to_have_count(4, timeout=15000)
    await cam.say("ხარისხის კონტროლი არაპიკის ვიზიტებზე უფასოა")
    await cam.aim(find(".pipeline span").nth(3))
    await advance("qc")
    await expect(find(".pipeline .active")).to_have_count(5, timeout=15000)
    await cam.say("ავტომობილი მზადაა", 1.5)
    await cam.click(find(".panel a.primary[href$='/checkout/']"), .6, opens=True)
    await cam.scroll(find(".invoice"), 100)
    await cam.say("გამჭვირვალე ინვოისი: −10% ფასდაკლება და მხოლოდ დადასტურებული სამუშაო")
    await expect(find(".invoice > .offer")).to_contain_text("10%")
    await expect(find(".invoice > .total")).to_contain_text("382")
    await cam.spot(find(".invoice > .offer"), find(".invoice > .total"), pad=4)
    await cam.pause(2.8)
    await cam.clear()
    await cam.say("უკონტაქტო გადახდა (დემო სიმულაცია)", .3)
    await cam.click(find("button[name=method][value=TBC]"), .3, opens=True)
    await page.wait_for_function("document.querySelector('.qr')?.naturalWidth > 100")
    await cam.scroll(find(".invoice"), 100)
    await cam.say("გადახდის შემდეგ იხსნება ერთჯერადი QR საშვი ავტომობილის გასაყვანად")
    await cam.spot(find(".qr"), pad=4)
    await cam.pause(2.8)
    await cam.clear()
    score = find("select[name=score]")
    await cam.scroll(score, 330)
    await cam.say("მომხმარებელი აფასებს მომსახურებას: 10/10")
    await cam.choose(score, "10", .7)
    await cam.click(find("form:has(select[name=score]) button"), .3, opens=True)
    await expect(find("main")).to_contain_text("10/10")
    await cam.scroll(find("section.panel").last, 330)
    await cam.pause(1.6)

    # Step 6. Manager.
    cam.chapter(6)
    await cam.say("მენეჯერი: 5 მთავარი მაჩვენებელი რეალურ დროში")
    await cam.click(find(".roles a[href='/dashboard/']"), .8, opens=True)
    after = await kpis(cam)
    for n in range(5):
        await cam.aim(find(".kpi-main").nth(n))
        await cam.pause(.55)
    changed = [n for n in range(5) if before[n] != after[n]]
    if changed:
        news = ", ".join(f"{after[n][0]} {before[n][1].replace(' ', '')} → {after[n][1].replace(' ', '')}" for n in changed[-2:])
        await cam.say("ჩვენი ვიზიტი უკვე აისახა: "+news)
        await cam.spot(*[find(".kpi").nth(n) for n in changed[-2:]], pad=2)
        await cam.pause(3.0)
        await cam.clear()
    flash = find("form[action*='/action/flash/'] button")
    await cam.say("დატვირთვა მიზანს ჩამორჩება: მენეჯერი ერთი დაწკაპებით რთავს აქციას", .5)
    await cam.click(flash, .3, opens=True)
    await expect(find(".notice.success")).to_contain_text("15%")
    await expect(flash).to_be_disabled()
    await cam.say("აქცია ჩაირთო: −15% არაპიკის საათებში, მომდევნო ორი საათი")
    await cam.spot(find(".notice.success"), flash, pad=4)
    await cam.pause(2.6)
    await cam.scroll(find(".graphs"), 92)
    await cam.say("მიზანი: დილის პიკი 38-დან 22 ავტომობილამდე, დატვირთვა დღეზე ნაწილდება")
    await cam.hover_chart("#loadChart", 0, 1.9)
    await cam.hover_chart("#loadChart", 3, 1.4)
    await cam.say("ფინანსური პროგნოზი: −450 ათასი ₾-დან +758 ათას ₾-მდე")
    await cam.hover_chart("#profitChart", 0, 1.4)
    await cam.hover_chart("#profitChart", 2, 1.8)
    await cam.scroll(0)

    # Step 7. Language.
    cam.chapter(7)
    await cam.say("მთელი სისტემა ორ ენაზე მუშაობს", .3)
    await cam.click(find(".language-pill [lang=en]"), .2, opens=True, lang="en")
    await expect(find("h1")).to_have_text("Operations dashboard")
    await cam.say("One click and the whole interface is in English", 2.6, step=f"Step 7/{len(CHAPTERS)-1}")
    await cam.click(find(".language-pill [lang=ka]"), .2, opens=True)
    await expect(find("h1")).to_have_text("მართვის პანელი")
    await cam.say("და ისევ ქართულად", 1.6)
    await cam.say("სრული გზა დაჯავშნიდან მართვამდე, ერთ სისტემაში", 3.0, step="MotionCare")
    return reference, before, after


async def record(base, site, folder, output):
    from playwright.async_api import async_playwright
    async with async_playwright() as play:
        browser = await play.chromium.launch(headless=True)
        try:
            async def context():
                ctx = await browser.new_context(viewport=SIZE, device_scale_factor=1, locale="ka-GE",
                                                timezone_id="Asia/Tbilisi", color_scheme="light")
                ctx.set_default_timeout(12000)
                # The app ships its own fonts. Skipping the CDN copy keeps every take identical.
                await ctx.route("https://**/*", lambda route: route.abort())
                return ctx

            desk, viewer = await context(), await context()
            staff = await desk.new_page()
            await desk.add_init_script("localStorage.setItem('motioncare.guide.v1', 'seen')")
            await staff.goto(base+"/dashboard/")
            if await staff.locator("body[data-demo=true]").count() != 1 or await staff.locator(".kpi").count() != 5:
                raise RuntimeError("The server needs DJANGO_DEBUG=1, MOTIONCARE_DEMO=1 and seeded data")
            if not await staff.locator("form[action*='/action/flash/'] button").is_enabled():
                raise RuntimeError("A flash offer is already active. Wait for it to end or use the default throwaway copy")

            page = await viewer.new_page()

            async def set_time(clock):
                offset = round((await asyncio.to_thread(site.set_time, clock))*1000)
                script = BROWSER_CLOCK.replace("OFFSET", str(offset))
                await viewer.add_init_script(script)
                await page.evaluate(script)
            if site:
                await viewer.add_init_script(BROWSER_CLOCK.replace("OFFSET", str(round(site.offset*1000))))
            await viewer.add_init_script(OVERLAY)
            cam, film = Camera(page, base), Film(folder)
            await page.goto(base+"/", wait_until="load")
            await cam.settle()
            await film.start(page)
            await cam.pause(.4)
            start = time.time()
            try:
                facts = await tell_story(cam, staff, site, set_time)
            except Exception:
                await page.screenshot(path=output/"recording_error.png")
                raise
            await film.stop()
            if cam.errors:
                raise RuntimeError(f"The site reported errors while recording: {cam.errors}")
            return film, start, [mark-start for mark in cam.marks], facts
        finally:
            await browser.close()


# --- Output ---------------------------------------------------------------------------

def find_ffmpeg():
    if found := shutil.which("ffmpeg"):
        return found
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit("FFmpeg is required. Install it or run: python -m pip install imageio-ffmpeg")


def check(ffmpeg, path):
    """Decode every frame, so a damaged file never replaces a good one."""
    result = subprocess.run([ffmpeg, "-hide_banner", "-nostdin", "-xerror", "-i", str(path), "-f", "null", "-"],
                            capture_output=True, encoding="utf-8", errors="replace")
    length = re.search(r"Duration: (\d+):(\d+):([\d.]+)", result.stderr)
    if result.returncode or not length or "1280x720" not in result.stderr:
        raise RuntimeError(f"{path.name} did not decode cleanly: {result.stderr[-800:]}")
    hours, minutes, seconds = map(float, length.groups())
    return hours*3600+minutes*60+seconds


def clock(seconds):
    return f"{int(seconds)//60:02d}:{int(seconds)%60:02d}"


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base-url", help="Record a running local server instead of a throwaway copy")
    parser.add_argument("--output", type=Path, default=OUTPUT, help="Folder for the video files and chapters.txt")
    args = parser.parse_args()
    output = args.output.resolve()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ffmpeg = find_ffmpeg()
    output.mkdir(exist_ok=True, parents=True)
    (output/"recording_error.png").unlink(missing_ok=True)
    with tempfile.TemporaryDirectory(prefix="motioncare-film-") as scratch:
        folder = Path(scratch)
        site = None if args.base_url else DemoSite(folder)
        try:
            base = args.base_url.rstrip("/") if args.base_url else site.start()
            wait_for(base+"/login/", 20)
            print(f"Recording {base} ({'throwaway database' if site else 'existing database'})…", flush=True)
            film, start, marks, (reference, before, after) = asyncio.run(record(base, site, folder, output))
        finally:
            if site:
                site.stop()
        print(f"Captured {len(film.frames)} frames. Encoding…", flush=True)
        files = film.encode(ffmpeg, start)
        lengths = [check(ffmpeg, path) for path in files]
        for path, length in zip(files, lengths):
            final = output/path.name
            shutil.copyfile(path, final)
            print(f"  {final}  {clock(length)}  {final.stat().st_size/1e6:.1f} MB")
    lines = [f"{clock(mark)}  Step {n} — {title}" for n, (mark, title) in enumerate(zip(marks, CHAPTERS))]
    (output/"chapters.txt").write_text("\n".join(lines)+"\n", encoding="utf-8")
    print("\n".join(lines))
    print("KPI changes:", json.dumps([[b, a[1]] for b, a in zip(before, after) if b != a], ensure_ascii=False))
    print("Throwaway database deleted." if site else f"Visit {reference} stays in the recorded database.")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--django"]:
        run_django(sys.argv[2:])
    else:
        main()
