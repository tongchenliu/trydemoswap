import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); g=await b.new_page(viewport={"width":int(sys.argv[3]),"height":int(sys.argv[4])}); g.on("pageerror",lambda e:print("ERR",e)); await g.goto("file://"+sys.argv[1]); await g.wait_for_timeout(500); await g.locator("#c").screenshot(path=sys.argv[2]); await b.close()
asyncio.run(main())
