"""Capture MotionCare's three Georgian jury demos against the running local demo.

    python -m pip install playwright imageio-ffmpeg
    python -m playwright install chromium
    python record_demos.py [--combined]

Only Playwright is required. FFmpeg (on PATH or supplied by imageio-ffmpeg)
also produces H.264 files. This performs a real local DEMO booking, reserves
one set of pads, simulates payment, records feedback and alerts the warehouse.
The two role videos follow the same job. No existing appointment is edited.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import math
import re
import secrets
import shutil
import subprocess
import tempfile
import time
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urlsplit

from playwright.async_api import Browser, Locator, Page, async_playwright, expect

BASE = "http://127.0.0.1:8000"
OUTPUT = Path(__file__).resolve().parent.parent / "assets" / "videos"
SIZE = {"width": 1280, "height": 720}
NAMES = ("01_client_workflow", "02_workshop_workflow", "03_manager_workflow")

# Use a shadow root so app styles and HTMX fragment swaps cannot affect the pointer.
POINTER = r"""
(() => {
  if (window.top !== window) return;
  history.scrollRestoration = 'manual';
  addEventListener('DOMContentLoaded', () => {
    const host = document.createElement('div');
    host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483647;overflow:hidden';
    document.body.append(host);
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<style>svg,i{position:absolute;top:0;left:0;pointer-events:none}svg{filter:drop-shadow(0 1px 2px #021811) drop-shadow(0 0 6px #1fffcab5)}i{width:24px;height:24px;border:2px solid #44ffcb;background:#27eeb633;border-radius:50%;margin:-14px}</style><svg width="23" height="28" viewBox="0 0 23 28"><path d="M2 2L20 16L12.5 16L17 25L12 27L7.5 17L2 22Z" fill="white" stroke="#06281f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const pointer=root.querySelector('svg');
    const place=(x,y)=>pointer.style.transform='translate3d('+(x-2)+'px,'+(y-2)+'px,0)';
    place(...JSON.parse(sessionStorage.getItem('mc-demo-pointer')||'[1160,110]'));
    addEventListener('pointermove', e=>place(e.clientX,e.clientY), true);
    addEventListener('pointerdown',e=>{
      const x=e.clientX,y=e.clientY;
      sessionStorage.setItem('mc-demo-pointer',JSON.stringify([x,y]));
      const ring=document.createElement('i');
      ring.style.left=x+'px'; ring.style.top=y+'px';root.prepend(ring);
      ring.animate([{transform:'scale(.2)',opacity:1},{transform:'scale(2.9)',opacity:0}],
                   {duration:620,easing:'ease-out'}).onfinish=()=>ring.remove();
    },true);
  },{once:true});
})();
"""


async def new_context(browser: Browser, folder: Path | None = None):
    options = {}
    if folder:
        options.update(record_video_dir=str(folder), record_video_size=SIZE)
    context = await browser.new_context(
        viewport=SIZE, device_scale_factor=1, locale="ka-GE", timezone_id="Asia/Tbilisi",
        color_scheme="light", reduced_motion="no-preference", **options
    )
    # Keep the camera on the workflow. Language and login still start fresh.
    await context.add_init_script("localStorage.setItem('motioncare.guide.v1', 'seen')")
    # MotionCare ships the fonts and the app UI locally. Don't wait for public CDNs.
    await context.route("https://**/*", lambda route: route.abort())
    if folder:
        await context.add_init_script(POINTER)
    context.set_default_timeout(12000)
    return context


class Camera:
    """Move a real mouse in screen coordinates and pause only after the UI has settled."""

    def __init__(self, page: Page):
        self.page = page
        self.x, self.y = 1160, 110
        self.errors = []
        page.on("pageerror", lambda exc: self.errors.append(str(exc)))
        page.on("response", lambda res: self.errors.append(f"HTTP {res.status} on {urlsplit(res.url).path}")
                if res.url.startswith(BASE) and res.status >= 400 else None)

    def find(self, selector: str) -> Locator:
        return self.page.locator(selector)

    async def pause(self, ms=1500):
        await self.page.wait_for_timeout(ms)

    async def ready(self, lang="ka"):
        await self.page.wait_for_load_state("domcontentloaded")
        await expect(self.find("html")).to_have_attribute("lang", lang)
        await expect(self.find("main h1")).to_be_visible()
        await self.page.evaluate("document.fonts.ready")
        await self.page.evaluate("""async()=>Promise.all([...document.images]
            .filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))""")

    async def open(self, path: str):
        response = await self.page.goto(BASE+path, wait_until="domcontentloaded")
        if not response or response.status != 200 or urlsplit(self.page.url).path != path:
            raise RuntimeError(f"Cannot open the local demo at {path}. Check the server and demo mode.")
        await self.ready()
        await self.pause(1850)

    async def scroll(self, y: float, ms=1350):
        moved = await self.page.evaluate("""async target=>{
          const to=Math.max(0,Math.min(Math.round(target),document.documentElement.scrollHeight-innerHeight));
          if(Math.abs(to-scrollY)<5)return false;
          scrollTo({top:to,behavior:'smooth'});
          const until=performance.now()+1800;
          while(Math.abs(scrollY-to)>2&&performance.now()<until)
              await new Promise(requestAnimationFrame);
          return true;
        }""", y)
        if moved:
            await self.pause(ms)

    async def frame(self, element: Locator, margin=80, ms=1400):
        await element.wait_for(state="visible")
        await self.scroll(await element.evaluate("(e,m)=>e.getBoundingClientRect().top+scrollY-m", margin), ms)

    async def move(self, x, y, duration=None):
        x0, y0 = self.x, self.y
        seconds = duration or min(.85, .32+math.hypot(x-x0,y-y0)/1450)
        start = time.monotonic()
        while True:
            t = min(1, (time.monotonic()-start)/seconds)
            fraction = t*t*(3-2*t)
            await self.page.mouse.move(x0+(x-x0)*fraction, y0+(y-y0)*fraction)
            if t >= 1:
                break
            await asyncio.sleep(.013)
        self.x, self.y = x, y

    async def aim(self, target: Locator, duration=None):
        await target.wait_for(state="visible")
        box = await target.bounding_box()
        if not box:
            raise RuntimeError(f"Missing bounds for {target}")
        top = await target.evaluate("el => el.closest('.topbar') ? 0 : document.querySelector('.topbar').offsetHeight")
        if box["y"] < top or box["y"]+box["height"] > SIZE["height"]-12:
            await self.frame(target, 300)
            box = await target.bounding_box()
        await self.move(box["x"]+box["width"]/2, box["y"]+box["height"]/2, duration)

    async def click(self, target: Locator, *, navigation=False, lang="ka", ms=1450, duration=None):
        await expect(target).to_be_enabled()
        await self.aim(target, duration)
        # Validate the hit just before pressing, including after a periodic HTMX swap.
        hit = await target.evaluate("(el,p)=>el.contains(document.elementFromPoint(...p))", [self.x,self.y])
        if not hit:
            raise RuntimeError(f"Obstructed click on {target}")
        await self.page.mouse.down()
        await self.pause(235)  # Give the click halo a few frames before any navigation.
        if navigation:
            async with self.page.expect_navigation(wait_until="domcontentloaded"):
                await self.page.mouse.up()
            await self.ready(lang)
        else:
            await self.page.mouse.up()
        await self.pause(ms)

    async def type_text(self, selector, text):
        field = self.find(selector)
        await self.click(field, ms=1200)
        await field.press_sequentially(text, delay=53)
        await self.pause(300)

    async def chart(self, selector, point):
        canvas = self.find(selector)
        x, y = await canvas.evaluate("""(el,i)=>{
          const chart=Chart.getChart(el), p=chart.getDatasetMeta(0).data[i].getCenterPoint();
          const rect=el.getBoundingClientRect();
          return [rect.left+p.x*rect.width/chart.width,rect.top+p.y*rect.height/chart.height];
        }""", point)
        await self.move(x, y)
        await self.page.wait_for_function("""([sel,i])=>{
          const tip=Chart.getChart(document.querySelector(sel)).tooltip;
          return tip.opacity>0 && tip.dataPoints?.[0]?.dataIndex===i;
        }""", arg=[selector, point])
        await self.pause(1700)


async def prepare_assets(page: Page):
    """Get the three existing sample pictures from the rendered demo report."""
    await page.goto(BASE+"/dashboard/", wait_until="domcontentloaded")
    await expect(page.locator("html")).to_have_attribute("lang", "ka")
    await expect(page.locator("body[data-demo=true]")).to_have_count(1)
    await expect(page.locator(".kpi")).to_have_count(5)
    await expect(page.locator("form[action*='/action/flash/'] button")).to_be_enabled()
    await page.goto(BASE+"/workshop/", wait_until="domcontentloaded")
    await expect(page.locator(".bay-card")).to_have_count(25)
    await expect(page.locator(".baygrid").first.locator(".bay-card.empty").first).to_be_visible()
    await page.goto(BASE+"/portal/", wait_until="domcontentloaded")
    await page.locator(".journey a[href$='/report/']").click()
    await page.evaluate("document.fonts.ready")
    await page.evaluate("""async()=>{const img=new Image(); img.src='/static/inspection.png'; await img.decode()}""")
    images = {}
    for key in ("brakes", "filter", "tire"):
        images[key] = await page.locator(".finding .sample."+key).first.screenshot()
    return images


async def dispatch(page: Page, plate: str, reference: str, images):
    """Act as reception in an unrecorded session. Only touch the newly booked ID."""
    await page.goto(BASE+"/appointments/?status=booked&q="+plate, wait_until="domcontentloaded")
    row = page.locator("tbody tr").filter(has_text=plate).filter(has_text=reference)
    await expect(row).to_have_count(1)
    bay = await row.locator("select option:not([value=''])").first.get_attribute("value")
    await row.locator("select").select_option(bay)
    await row.locator("button[name=assign]").click()
    await page.wait_for_url(BASE+f"/workshop/{bay}/")
    job = str(int(reference.split("-")[1]))
    await expect(page.locator("form:has(input[name=stage]) input[name=job]")).to_have_value(job)
    await page.locator("form:has(input[name=stage][value=checkin]) button").click()
    await expect(page.locator("input[name=stage]")).to_have_value("diagnostics")
    form = page.locator("form[action$='/finding/']")
    csrf = await form.locator("input[name=csrfmiddlewaretoken]").input_value()
    part = await form.locator("select[name=part] option").filter(has_text="წინა სამუხრუჭე ხუნდები").get_attribute("value")
    cabin = await form.locator("select[name=part] option").filter(has_text="სალონის ჰაერის ფილტრი").get_attribute("value")
    findings = [
        ("brakes","წინა სამუხრუჭე ხუნდები","ხუნდები გაცვეთილია. უსაფრთხოებისთვის გირჩევთ ორივე მხარეს შეცვლას.","critical",part,160,60,35),
        ("filter","სალონის ჰაერის ფილტრი","ფილტრი დაბინძურებულია. მისი შეცვლა სალონის ვენტილაციას გააუმჯობესებს.","recommended",cabin,45,15,10),
        ("tire","საბურავის პროტექტორი","ოთხივე საბურავის პროტექტორის სიღრმე ნორმაშია. ჩარევა საჭირო არ არის.","ok","",0,0,0),
    ]
    for image,title,description,severity,sku,cost,labor,minutes in findings:
        response = await page.request.post(BASE+f"/workshop/{bay}/finding/", max_redirects=0,
            multipart={"job":job,"csrfmiddlewaretoken":csrf,"title":title,"description":description,
                       "severity":severity,"part":sku,"part_cost":str(cost),"labor_cost":str(labor),
                       "minutes":str(minutes),"media":{"name":image+".png","mimeType":"image/png",
                                                     "buffer":images[image]}})
        if response.status != 302:
            raise RuntimeError(f"Inspection upload failed for {image} (HTTP {response.status})")
    print(f"  {reference} checked into bay {bay} with three photos", flush=True)
    return bay


async def book(c: Camera, plate):
    await c.open("/book/")
    for field, text in (("model","Toyota RAV4"),("plate",plate),("name","ნინო მაისურაძე"),("phone","+995555000010")):
        await c.type_text(f".booking input[name={field}]", text)
    more = c.page.get_by_role("button", name="გაგრძელება", exact=True)
    await c.click(more)
    oil = c.find("label.service-option").filter(has_text="ზეთისა და ფილტრების შეცვლა")
    await c.click(oil)
    await c.click(more)
    tomorrow = date.fromisoformat(await c.find("input[name=day]").get_attribute("min"))+timedelta(days=1)
    day = c.find("input[name=day]")
    if await day.input_value() != tomorrow.isoformat():
        await c.aim(day)
        await day.fill(tomorrow.isoformat())
        await c.pause(1300)
    await c.frame(c.find(".slot-grid"), 165)
    await expect(c.find(".slot-grid .offer")).to_contain_text("-10%")
    await c.aim(c.find("button.slot").filter(has_text="09:30"))
    await c.pause(1250)
    await c.click(c.find("button.slot.quiet").filter(has_text="13:00"), ms=1750)
    await expect(c.find(".summary .total")).to_contain_text("162.00")
    await c.aim(c.find(".estimate"))
    await c.pause(1350)
    await c.click(c.find(".booking button[type=submit]"), navigation=True)
    await expect(c.find(".pipeline")).to_be_visible()
    summary = await c.find(".page-heading .subhead").inner_text()
    fields = [s.strip() for s in summary.split("·")]
    if len(fields) < 2 or fields[0] != plate or not re.fullmatch(r"MC-\d+", fields[1]):
        raise RuntimeError("The booking did not land on the expected private visit")
    return fields[1]


async def customer(c: Camera):
    await expect(c.find(".pipeline .active")).to_have_count(2, timeout=16000)
    await c.frame(c.find(".tracker"), 105)
    await c.aim(c.find(".tracker .details div").first)
    await c.pause(1750)
    await c.aim(c.find(".tracker .eta"))
    await c.pause(1550)
    await c.click(c.find(".journey a[href$='/report/']"), navigation=True, ms=1850)
    await expect(c.find(".gallery .finding")).to_have_count(3)
    await c.frame(c.find(".gallery"), 60, 1850)
    await c.aim(c.find(".finding .critical"))
    await c.pause(1350)
    await c.frame(c.find(".gallery article").last, 235, 1450)
    await c.frame(c.find(".gallery"), 72, 1400)
    approve = c.find("article:has(.critical) button[value=approved]")
    await expect(approve).to_have_text("დადასტურება")
    await c.click(approve, ms=1800)
    await expect(c.find("article:has(.critical) .approved")).to_be_visible()
    await c.scroll(0, 1550)
    invoice = c.find("#report .text-link")
    await expect(invoice).to_contain_text("382")
    await c.aim(invoice)
    await c.pause(1500)
    await c.frame(c.find(".gallery"), 62)
    await c.click(c.find("article:has(.recommended) button[value=deferred]"), ms=1550)
    await expect(c.find(".finding .deferred")).to_be_visible()
    await c.scroll(0)
    await c.click(c.find(".journey a[href$='/status/']"), navigation=True)
    await c.aim(c.find(".pipeline span").last)
    await expect(c.find(".pipeline .active")).to_have_count(5, timeout=24000)
    await c.pause(1600)
    await c.click(c.find(".journey a[href$='/checkout/']"), navigation=True, ms=1800)
    await expect(c.find(".split .offer")).to_contain_text("10%")
    await expect(c.find(".split .total")).to_contain_text("382")
    await c.aim(c.find(".split .offer"))
    await c.pause(1550)
    await c.click(c.find("button[name=method][value=TBC]"), navigation=True, ms=1900)
    await c.page.wait_for_function("document.querySelector('.qr')?.naturalWidth > 100")
    await c.aim(c.find(".qr"))
    await c.pause(1700)
    await c.frame(c.find("select[name=score]"), 300)
    score = c.find("select[name=score]")
    await c.aim(score)
    await score.select_option("10")
    await c.pause(1500)
    await c.click(c.find("form:has(select[name=score]) button"), navigation=True, ms=1800)
    await expect(c.find("main")).to_contain_text("10/10")
    await c.scroll(110, 1750)
    await c.move(1210, 620)
    await c.pause(1700)


async def workshop(c: Camera, bay, reference, plate):
    await c.open("/workshop/")
    cards = c.find(".bay-card")
    await expect(cards).to_have_count(25)
    active = c.find(f".bay-card[href='/workshop/{bay}/']")
    await expect(active).to_contain_text(reference)
    await c.aim(active)
    await c.pause(1250)
    # Move down one viewport at a time, retaining overlap between the two zones.
    bottom = await c.page.evaluate("document.documentElement.scrollHeight-innerHeight")
    for n in range(1, math.ceil(bottom/490)+1):
        await c.scroll(n*490, 1350)
    await c.frame(active, 195, 1250)
    await c.click(active, navigation=True, ms=1800)
    await expect(c.find(".split h2").first).to_contain_text(plate)
    await expect(c.find("form[action$='/finding/']")).to_be_visible()
    await c.aim(c.find("input[name=title]"))
    await c.pause(1350)
    await c.frame(c.find(".record").first, 115, 1450)
    await c.aim(c.find(".record").nth(1))
    await expect(c.find(".record .approved")).to_be_visible(timeout=22000)
    await c.pause(1450)
    await c.scroll(0, 1200)
    async def advance(stage):
        control = c.find(f"form:has(input[name=stage][value='{stage}']) button")
        await c.click(control, navigation=True, ms=1550)
    await advance("diagnostics")
    await c.frame(c.find(".record").first, 145)
    await expect(c.find(".record .deferred")).to_be_visible(timeout=20000)
    await c.aim(c.find(".record .approved"))
    await c.pause(1300)
    await c.scroll(0, 1200)
    await advance("work")
    await advance("qc")
    await expect(c.find(".notice.success")).to_contain_text("მზადაა")
    await expect(c.find(f".bay-card.empty[href='/workshop/{bay}/']")).to_be_visible()
    await c.aim(c.find(f".bay-card[href='/workshop/{bay}/']"))
    await c.pause(1750)


async def manager(c: Camera):
    await c.open("/dashboard/")
    await expect(c.find(".kpi")).to_have_count(5)
    await expect(c.find(".goal.warning").first).to_be_visible()
    await c.aim(c.find(".kpi .goal").first)
    await c.pause(1600)
    # Warehouse escalation gives visible confirmation without changing future pricing.
    await c.click(c.find("form[action*='/action/warehouse/'] button"), navigation=True, ms=1950)
    await expect(c.find(".notice.success")).to_contain_text("საწყობს")
    await c.aim(c.find(".notice.success"))
    await c.pause(1450)
    await c.frame(c.find(".graphs"), 70, 1550)
    await c.chart("#loadChart", 0)
    await c.chart("#loadChart", 3)
    await c.chart("#profitChart", 0)
    await c.chart("#profitChart", 2)
    await c.move(1190, 475)
    await c.pause(1200)
    await c.scroll(0, 1350)
    await c.click(c.find(".language-pill [lang=en]"), navigation=True, lang="en", ms=1350)
    await expect(c.find("h1")).to_have_text("Operations dashboard")
    await c.click(c.find(".language-pill [lang=ka]"), navigation=True, ms=1800, duration=.40)
    await expect(c.find("h1")).to_have_text("მართვის პანელი")
    await c.move(1140, 100)
    await c.pause(1600)


async def start_camera(browser, folder):
    context = await new_context(browser, folder)
    return Camera(await context.new_page())


async def finish(camera: Camera, path):
    page = camera.page
    if camera.errors:
        raise RuntimeError(f"Browser errors in {path.stem}: {camera.errors}")
    await page.context.close()
    await page.video.save_as(path)
    print(f"  Captured {path.name}", flush=True)


async def capture(folder: Path):
    async with async_playwright() as play:
        browser = await play.chromium.launch(headless=True)
        try:
            desk = await new_context(browser)
            staff = await desk.new_page()
            print("Checking Georgian demo, open bays, discount and inspection photos…", flush=True)
            images = await prepare_assets(staff)
            plate = f"TB-{100+secrets.randbelow(900)}-{secrets.choice('ABCDE')}T"
            print("Recording the customer booking…", flush=True)
            client = await start_camera(browser, folder)
            reference = await book(client, plate)
            bay = await dispatch(staff, plate, reference, images)
            await desk.close()

            async def record_workshop():
                mechanic = await start_camera(browser, folder)
                await workshop(mechanic, bay, reference, plate)
                await finish(mechanic, folder/(NAMES[1]+".webm"))

            print("Recording customer and workshop handoffs…", flush=True)
            async with asyncio.TaskGroup() as group:
                group.create_task(record_workshop())
                group.create_task(customer(client))
            await finish(client, folder/(NAMES[0]+".webm"))
            print("Recording the dashboard and language switch…", flush=True)
            executive = await start_camera(browser, folder)
            await manager(executive)
            await finish(executive, folder/(NAMES[2]+".webm"))
        finally:
            await browser.close()


def find_ffmpeg():
    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg:
        return ffmpeg
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except (ImportError, RuntimeError):
        return None


def run_ffmpeg(exe, *args):
    proc = subprocess.run([exe, "-hide_banner", "-nostdin", "-y", *map(str,args)],
                          capture_output=True, encoding="utf-8", errors="replace")
    if proc.returncode:
        raise RuntimeError(proc.stderr[-1800:])
    return proc.stderr


def probe(path, exe):
    if not exe:
        # Playwright writes WebM duration in milliseconds (EBML Duration, float64).
        import struct
        with path.open("rb") as f:
            header = f.read(8192)
        start = header.find(b"\x44\x89\x88")
        if start < 0:
            return None
        return struct.unpack_from(">d",header,start+3)[0]/1000
    # Decode the whole video to detect corrupt frames. No separate ffprobe needed.
    log = run_ffmpeg(exe, "-xerror", "-i", path, "-an", "-f", "null", "-")
    if not re.search(r"Video: [^\n]*\b1280x720\b", log):
        raise RuntimeError(f"Unexpected resolution in {path}")
    duration = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log)
    if not duration:
        raise RuntimeError(f"Missing duration in {path}")
    h,m,s = map(float,duration.groups())
    return round(h*3600+m*60+s,2)


def publish(folder, combined):
    ffmpeg = find_ffmpeg()
    files = [folder/(name+".webm") for name in NAMES]
    if ffmpeg:
        print("Encoding H.264 presentation copies…", flush=True)
        encoders = subprocess.check_output([ffmpeg, "-hide_banner", "-encoders"], text=True)
        for source in files.copy():
            dest = source.with_suffix(".mp4")
            # Playwright starts on an empty page. Hold the settled first view in
            # its place for the opening 12 frames (0.48 s at the native 25 fps).
            # Both encoders read the original. Keep timing and all actions intact.
            hold = "trim=start_frame=12,setpts=PTS-STARTPTS,tpad=start=12:start_mode=clone"
            run_ffmpeg(ffmpeg, "-i",source, "-an", "-vf",hold, "-c:v","libx264","-preset","veryfast",
                       "-crf","16","-pix_fmt","yuv420p","-movflags","+faststart",dest)
            if "libvpx-vp9" in encoders:
                polished = folder/"opening.webm"
                run_ffmpeg(ffmpeg, "-i",source, "-an","-vf",hold, "-c:v","libvpx-vp9",
                           "-deadline","realtime","-cpu-used","6","-threads","6",
                           "-row-mt","1","-tile-columns","2","-lossless","1",polished)
                polished.replace(source)
            files.append(dest)
        if combined:
            for extension in ("webm","mp4"):
                manifest = folder/"playlist.txt"
                manifest.write_text("".join(f"file '{n}.{extension}'\n" for n in NAMES),encoding="ascii")
                joined = folder/("04_combined."+extension)
                extra = ["-movflags","+faststart"] if extension=="mp4" else []
                run_ffmpeg(ffmpeg, "-f","concat","-safe","1","-i",manifest,"-c","copy",*extra,joined)
                files.append(joined)
    else:
        print("No full FFmpeg installation. Keeping the original three WebM recordings.")
    print("Checking all recorded files…", flush=True)
    durations = {file.name:probe(file,ffmpeg) for file in files}
    for source in files:
        path = OUTPUT/source.name
        source.replace(path)
        seconds = durations[source.name]
        print(f"  {path}  {seconds:.2f} s" if seconds else f"  {path}", flush=True)
    (OUTPUT/"durations.json").write_text(json.dumps(durations,indent=2)+"\n",encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--combined", action="store_true", help="Also join the three demos in role order with FFmpeg")
    args = parser.parse_args()
    OUTPUT.mkdir(exist_ok=True, parents=True)
    # Keep earlier recordings intact until the entire new set passes validation.
    with tempfile.TemporaryDirectory(prefix="recording-",dir=OUTPUT) as scratch:
        folder = Path(scratch)
        asyncio.run(capture(folder))
        publish(folder, args.combined)


if __name__ == "__main__":
    main()
