import asyncio
from playwright.async_api import async_playwright
exec(open('speed.py').read().split("async def main")[0].split("import async_playwright")[1])
V={"all":"","no fruit":"lemurmerge.G.list.length=0;","no text":"CanvasRenderingContext2D.prototype.strokeText=CanvasRenderingContext2D.prototype.fillText=()=>{};","no images":"CanvasRenderingContext2D.prototype.drawImage=()=>{};","no strokes":"CanvasRenderingContext2D.prototype.stroke=()=>{};","no fill":"CanvasRenderingContext2D.prototype.fill=()=>{};CanvasRenderingContext2D.prototype.fillRect=()=>{};"}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for n,js in V.items():
            c=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True,locale="zh-CN"); g=await c.new_page(); await g.goto("file:///home/claude/merge/index.html"); await g.wait_for_timeout(300); await g.evaluate(FULL); await g.wait_for_timeout(2500); await g.evaluate("()=>{"+js+"}"); await g.wait_for_timeout(400); print(n,await g.evaluate(INT),await g.evaluate("[lemurmerge.state.mode,lemurmerge.G.over,lemurmerge.G.list.length]")); await c.close()
        await b.close()
asyncio.run(main())
